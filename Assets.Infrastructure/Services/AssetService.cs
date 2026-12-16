using Assets.Common.Constants;
using Assets.Common.Exceptions;
using Assets.Common.Helpers;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Assets;
using Assets.Domain.Dtos.Assignments;
using Assets.Domain.Dtos.History;
using Assets.Domain.Entities;
using Assets.Domain.Enums;
using Assets.Domain.Interfaces.Repositories;
using Assets.Domain.Interfaces.Services;
using AutoMapper;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Assets.Infrastructure.Services;

public sealed class AssetService : IAssetService
{
    #region Fields

    private const int MaxTagRetries = 3;
    private const long MaxImageBytes = 2 * 1024 * 1024;
    private static readonly string[] AllowedImageExtensions = [".jpg", ".jpeg", ".png", ".webp"];

    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUserService _currentUserService;
    private readonly IImageStorageService _imageStorageService;
    private readonly IClock _clock;
    private readonly IMapper _mapper;
    private readonly ILogger<AssetService> _logger;

    #endregion

    #region Constructor

    public AssetService(
        IUnitOfWork unitOfWork,
        ICurrentUserService currentUserService,
        IImageStorageService imageStorageService,
        IClock clock,
        IMapper mapper,
        ILogger<AssetService> logger)
    {
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
        _imageStorageService = imageStorageService;
        _clock = clock;
        _mapper = mapper;
        _logger = logger;
    }

    #endregion

    #region Public Methods

    public Task<PagedResult<AssetListDto>> GetPagedAsync(AssetFilterRequest filter,
        CancellationToken cancellationToken = default)
    {
        return _unitOfWork.Assets.GetPagedAsync(filter, cancellationToken);
    }

    public async Task<AssetDetailDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var asset = await _unitOfWork.Assets.GetDetailByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.AssetNotFound);

        return MapDetailDto(asset);
    }

    public async Task<AssetDetailDto> CreateAsync(CreateAssetDto request, CancellationToken cancellationToken = default)
    {
        var category = await GetActiveCategoryAsync(request.CategoryId, cancellationToken);
        var client = request.ClientId.HasValue
            ? await GetActiveClientAsync(request.ClientId.Value, cancellationToken)
            : null;
        var serialNumber = NormalizeSerialNumber(request.SerialNumber);

        await ValidateSerialNumberAsync(serialNumber, category.RequiresSerialNumber, null, cancellationToken);
        var normalizedSpecs = AssetSpecValidator.ValidateAndNormalize(request.SpecsJson, category.FieldTemplateJson);
        var (actorId, actorName) = await GetActorInfoAsync(cancellationToken);

        var createdId = await InsertAssetWithRetryAsync(request, category, client, serialNumber, normalizedSpecs, actorId, actorName, cancellationToken);
        return await GetByIdAsync(createdId, cancellationToken);
    }

    public async Task<AssetDetailDto> UpdateAsync(int id, UpdateAssetDto request, CancellationToken cancellationToken = default)
    {
        var asset = await _unitOfWork.Assets.GetWithCategoryForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.AssetNotFound);

        EnsureNotRetired(asset);

        if (request.ClientId != asset.ClientId)
        {
            throw new BusinessRuleException(AppMessages.AssetOwnerLocked);
        }

        if (!asset.IsClientAsset && request.Cost <= 0m)
        {
            throw new BusinessRuleException(AppMessages.AssetCostMustBePositive);
        }

        var targetCategory = await ResolveTargetCategoryAsync(asset, request.CategoryId, cancellationToken);
        var serialNumber = NormalizeSerialNumber(request.SerialNumber);

        await ValidateSerialNumberAsync(serialNumber, targetCategory.RequiresSerialNumber, id, cancellationToken);
        var normalizedSpecs = AssetSpecValidator.ValidateAndNormalize(request.SpecsJson, targetCategory.FieldTemplateJson);
        var (actorId, actorName) = await GetActorInfoAsync(cancellationToken);

        ApplyUpdateFields(asset, request, targetCategory.Id, serialNumber, normalizedSpecs);
        await SaveUpdateWithHistoryAsync(asset, actorId, actorName, cancellationToken);

        _logger.LogInformation("Asset {AssetId} ({AssetTag}) updated by user {UserId}.", asset.Id, asset.AssetTag, actorId);
        return await GetByIdAsync(asset.Id, cancellationToken);
    }

    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var asset = await _unitOfWork.Assets.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.AssetNotFound);

        if (asset.Status == AssetStatus.Assigned)
        {
            throw new BusinessRuleException(AppMessages.AssetAssignedCannotDelete);
        }

        _unitOfWork.Assets.SoftDelete(asset);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Asset {AssetId} ({AssetTag}) soft-deleted by user {UserId}.", asset.Id, asset.AssetTag, _currentUserService.UserId);
    }

    public async Task<AssetDetailDto> RetireAsync(int id, AssetRetireRequestDto request, CancellationToken cancellationToken = default)
    {
        var asset = await _unitOfWork.Assets.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.AssetNotFound);

        if (asset.Status == AssetStatus.Assigned)
        {
            throw new BusinessRuleException(AppMessages.AssetAssignedCannotRetire);
        }

        if (asset.Status == AssetStatus.Retired)
        {
            return await GetByIdAsync(asset.Id, cancellationToken);
        }

        var (actorId, actorName) = await GetActorInfoAsync(cancellationToken);
        asset.Status = AssetStatus.Retired;

        await AddHistoryAndSaveAsync(asset.Id, AssetHistoryEventType.Retired,
            string.Format(AppMessages.HistoryAssetRetired, actorName, request.Reason.Trim()), actorId, cancellationToken);

        _logger.LogInformation("Asset {AssetId} ({AssetTag}) retired by user {UserId}.", asset.Id, asset.AssetTag, actorId);
        return await GetByIdAsync(asset.Id, cancellationToken);
    }

    public async Task<AssetDetailDto> SendToRepairAsync(int id, AssetSendToRepairDto request, CancellationToken cancellationToken = default)
    {
        var asset = await _unitOfWork.Assets.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.AssetNotFound);

        if (asset.Status != AssetStatus.Available)
        {
            throw new BusinessRuleException(AppMessages.AssetCannotSendToRepair);
        }

        var (actorId, actorName) = await GetActorInfoAsync(cancellationToken);
        asset.Status = AssetStatus.UnderRepair;

        await AddHistoryAndSaveAsync(asset.Id, AssetHistoryEventType.SentToRepair,
            string.Format(AppMessages.HistorySentToRepair, actorName, request.Reason.Trim()), actorId, cancellationToken);

        _logger.LogInformation("Asset {AssetId} ({AssetTag}) sent to repair by user {UserId}.", asset.Id, asset.AssetTag, actorId);
        return await GetByIdAsync(asset.Id, cancellationToken);
    }

    public async Task<AssetDetailDto> MarkRepairedAsync(int id, AssetMarkRepairedDto request, CancellationToken cancellationToken = default)
    {
        var asset = await _unitOfWork.Assets.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.AssetNotFound);

        if (asset.Status != AssetStatus.UnderRepair)
        {
            throw new BusinessRuleException(AppMessages.AssetCannotMarkRepaired);
        }

        if (request.Condition is not (AssetCondition.New or AssetCondition.Good or AssetCondition.Refurbished))
        {
            throw new BusinessRuleException(AppMessages.AssetRepairedConditionInvalid);
        }

        var (actorId, actorName) = await GetActorInfoAsync(cancellationToken);
        asset.Status = AssetStatus.Available;
        asset.CurrentCondition = request.Condition;

        var notesText = string.IsNullOrWhiteSpace(request.Notes) ? AppMessages.HistoryNoRemarks : request.Notes.Trim();
        await AddHistoryAndSaveAsync(asset.Id, AssetHistoryEventType.Repaired,
            string.Format(AppMessages.HistoryMarkedRepaired, actorName, request.Condition, notesText), actorId, cancellationToken);

        _logger.LogInformation("Asset {AssetId} ({AssetTag}) marked repaired by user {UserId}.", asset.Id, asset.AssetTag, actorId);
        return await GetByIdAsync(asset.Id, cancellationToken);
    }

    public async Task<AssetDetailDto> UploadImageAsync(
        int id,
        Stream content,
        string fileName,
        long length,
        CancellationToken cancellationToken = default)
    {
        var asset = await _unitOfWork.Assets.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.AssetNotFound);

        EnsureNotRetired(asset);
        var extension = ValidateImageUpload(fileName, length);
        var (actorId, actorName) = await GetActorInfoAsync(cancellationToken);

        var oldImagePath = asset.ImagePath;
        var newImagePath = await _imageStorageService.SaveAsync(content, extension, cancellationToken);

        try
        {
            asset.ImagePath = newImagePath;
            await AddHistoryAndSaveAsync(asset.Id, AssetHistoryEventType.Updated,
                string.Format(AppMessages.HistoryImageUpdated, asset.Name, asset.AssetTag, actorName), actorId, cancellationToken);
        }
        catch
        {
            _imageStorageService.Delete(newImagePath);
            throw;
        }

        // Delete the previous file only after the database update succeeds.
        _imageStorageService.Delete(oldImagePath);
        return await GetByIdAsync(asset.Id, cancellationToken);
    }

    public async Task<AssetDetailDto> RemoveImageAsync(int id, CancellationToken cancellationToken = default)
    {
        var asset = await _unitOfWork.Assets.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.AssetNotFound);

        EnsureNotRetired(asset);

        if (string.IsNullOrWhiteSpace(asset.ImagePath))
        {
            return await GetByIdAsync(asset.Id, cancellationToken);
        }

        var (actorId, actorName) = await GetActorInfoAsync(cancellationToken);
        var oldImagePath = asset.ImagePath;
        asset.ImagePath = null;

        await AddHistoryAndSaveAsync(asset.Id, AssetHistoryEventType.Updated,
            string.Format(AppMessages.HistoryImageRemoved, asset.Name, asset.AssetTag, actorName), actorId, cancellationToken);

        _imageStorageService.Delete(oldImagePath);
        return await GetByIdAsync(asset.Id, cancellationToken);
    }

    public async Task<PagedResult<AssetHistoryDto>> GetHistoryAsync(
        int id,
        PagedRequest request,
        CancellationToken cancellationToken = default)
    {
        if (!await _unitOfWork.Assets.ExistsAsync(a => a.Id == id, cancellationToken))
        {
            throw new NotFoundException(AppMessages.AssetNotFound);
        }

        return await _unitOfWork.AssetHistory.GetByAssetIdAsync(id, request, cancellationToken);
    }

    public async Task<PagedResult<AssetAssignmentDto>> GetAssignmentsAsync(
        int id,
        PagedRequest request,
        CancellationToken cancellationToken = default)
    {
        if (!await _unitOfWork.Assets.ExistsAsync(a => a.Id == id, cancellationToken))
        {
            throw new NotFoundException(AppMessages.AssetNotFound);
        }

        return await _unitOfWork.Assignments.GetByAssetIdAsync(id, request, cancellationToken);
    }

    #endregion

    #region Private Methods

    private async Task<int> InsertAssetWithRetryAsync(
        CreateAssetDto request,
        Category category,
        Client? client,
        string? serialNumber,
        string normalizedSpecs,
        int actorId,
        string actorName,
        CancellationToken cancellationToken)
    {
        for (var attempt = 1; attempt <= MaxTagRetries; attempt++)
        {
            var asset = _mapper.Map<Asset>(request);
            asset.ClientId = client?.Id;
            asset.SerialNumber = serialNumber;
            asset.SpecsJson = normalizedSpecs;
            asset.Status = AssetStatus.Available;
            asset.AssetTag = await _unitOfWork.Assets.GenerateNextAssetTagAsync(category.Code, client is not null, cancellationToken);

            try
            {
                await _unitOfWork.ExecuteInTransactionAsync(async ct =>
                {
                    await _unitOfWork.Assets.AddAsync(asset, ct);
                    await _unitOfWork.SaveChangesAsync(ct);

                    var description = client is not null
                        ? string.Format(AppMessages.HistoryClientAssetCreated, asset.Name, asset.AssetTag, client.Name, actorName)
                        : string.Format(AppMessages.HistoryAssetCreated, asset.Name, asset.AssetTag, actorName);

                    var history = new AssetHistory
                    {
                        AssetId = asset.Id,
                        EventType = AssetHistoryEventType.Created,
                        Description = description,
                        PerformedByUserId = actorId,
                        EventOn = _clock.UtcNow
                    };

                    await _unitOfWork.AssetHistory.AddAsync(history, ct);
                    await _unitOfWork.SaveChangesAsync(ct);
                }, cancellationToken);

                _logger.LogInformation("Asset {AssetId} ({AssetTag}) created in category {CategoryCode} by user {UserId}.",
                    asset.Id, asset.AssetTag, category.Code, actorId);
                return asset.Id;
            }
            catch (DbUpdateException) when (attempt < MaxTagRetries)
            {
                // Clear failed tracked entities and retry tag generation if a concurrent insert claimed the same tag.
                _unitOfWork.ClearTracker();
                _logger.LogWarning("Concurrent asset tag collision on attempt {Attempt} for category {CategoryCode}.", attempt, category.Code);
            }
        }

        throw new ConflictException(AppMessages.ConcurrencyRetryExhausted);
    }

    private async Task<Category> ResolveTargetCategoryAsync(Asset asset, int requestedCategoryId, CancellationToken cancellationToken)
    {
        if (requestedCategoryId == asset.CategoryId)
        {
            return asset.Category;
        }

        if (await _unitOfWork.Assets.HasAnyAssignmentHistoryAsync(asset.Id, cancellationToken))
        {
            throw new BusinessRuleException(AppMessages.AssetCategoryLockedWithHistory);
        }

        return await GetActiveCategoryAsync(requestedCategoryId, cancellationToken);
    }

    private static void ApplyUpdateFields(
        Asset asset,
        UpdateAssetDto request,
        int targetCategoryId,
        string? serialNumber,
        string normalizedSpecs)
    {
        if (request.RowVersion.Length > 0)
        {
            asset.RowVersion = request.RowVersion;
        }

        asset.SerialNumber = serialNumber;
        asset.Name = request.Name.Trim();
        asset.Brand = request.Brand.Trim();
        asset.Model = request.Model.Trim();
        asset.CategoryId = targetCategoryId;
        asset.PurchaseDate = request.PurchaseDate;
        asset.Cost = request.Cost;
        asset.WarrantyExpiryDate = request.WarrantyExpiryDate;
        asset.Location = request.Location.Trim();
        asset.CurrentCondition = request.CurrentCondition;
        asset.SpecsJson = normalizedSpecs;
        asset.Notes = string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim();
    }

    private async Task SaveUpdateWithHistoryAsync(Asset asset, int actorId, string actorName, CancellationToken cancellationToken)
    {
        try
        {
            var description = asset.Client is not null
                ? string.Format(AppMessages.HistoryClientAssetUpdated, asset.Name, asset.AssetTag, asset.Client.Name, actorName)
                : string.Format(AppMessages.HistoryAssetUpdated, asset.Name, asset.AssetTag, actorName);

            await AddHistoryAndSaveAsync(asset.Id, AssetHistoryEventType.Updated, description, actorId, cancellationToken);
        }
        catch (DbUpdateConcurrencyException)
        {
            throw new ConflictException(AppMessages.AssetConcurrencyConflict);
        }
    }

    private async Task AddHistoryAndSaveAsync(
        int assetId,
        AssetHistoryEventType eventType,
        string description,
        int actorId,
        CancellationToken cancellationToken)
    {
        var history = new AssetHistory
        {
            AssetId = assetId,
            EventType = eventType,
            Description = description,
            PerformedByUserId = actorId,
            EventOn = _clock.UtcNow
        };

        await _unitOfWork.AssetHistory.AddAsync(history, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    private static void EnsureNotRetired(Asset asset)
    {
        if (asset.Status == AssetStatus.Retired)
        {
            throw new BusinessRuleException(AppMessages.AssetRetiredCannotEdit);
        }
    }

    private static string ValidateImageUpload(string fileName, long length)
    {
        if (length <= 0)
        {
            throw new BusinessRuleException(AppMessages.ImageFileRequired);
        }

        if (length > MaxImageBytes)
        {
            throw new BusinessRuleException(AppMessages.ImageFileTooLarge);
        }

        var extension = Path.GetExtension(fileName)?.Trim().ToLowerInvariant() ?? string.Empty;
        if (!AllowedImageExtensions.Contains(extension, StringComparer.OrdinalIgnoreCase))
        {
            throw new BusinessRuleException(AppMessages.ImageInvalidExtension);
        }

        return extension;
    }

    private AssetDetailDto MapDetailDto(Asset asset)
    {
        var dto = _mapper.Map<AssetDetailDto>(asset);
        dto.Specs = AssetSpecValidator.ParseToDictionary(asset.SpecsJson);
        return dto;
    }

    private async Task<Category> GetActiveCategoryAsync(int categoryId, CancellationToken cancellationToken)
    {
        var category = await _unitOfWork.Categories.GetByIdAsync(categoryId, cancellationToken)
            ?? throw new NotFoundException(AppMessages.CategoryNotFound);

        if (!category.IsActive)
        {
            throw new BusinessRuleException(AppMessages.CategoryInactive);
        }

        return category;
    }

    private async Task<Client> GetActiveClientAsync(int clientId, CancellationToken cancellationToken)
    {
        var client = await _unitOfWork.Clients.GetByIdAsync(clientId, cancellationToken)
            ?? throw new NotFoundException(AppMessages.ClientNotFound);

        if (!client.IsActive)
        {
            throw new BusinessRuleException(AppMessages.ClientInactive);
        }

        return client;
    }

    private static string? NormalizeSerialNumber(string? serialNumber)
    {
        return string.IsNullOrWhiteSpace(serialNumber) ? null : serialNumber.Trim();
    }

    private async Task ValidateSerialNumberAsync(
        string? serialNumber,
        bool requiresSerialNumber,
        int? excludeAssetId,
        CancellationToken cancellationToken)
    {
        if (requiresSerialNumber && string.IsNullOrWhiteSpace(serialNumber))
        {
            throw new BusinessRuleException(AppMessages.AssetSerialRequired);
        }

        if (!string.IsNullOrWhiteSpace(serialNumber) &&
            await _unitOfWork.Assets.SerialNumberExistsAsync(serialNumber, excludeAssetId, cancellationToken))
        {
            throw new ConflictException(AppMessages.AssetSerialExists);
        }
    }

    private async Task<(int UserId, string FullName)> GetActorInfoAsync(CancellationToken cancellationToken)
    {
        var userId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException(AppMessages.UnauthorizedError);

        if (!string.IsNullOrWhiteSpace(_currentUserService.FullName))
        {
            return (userId, _currentUserService.FullName);
        }

        var user = await _unitOfWork.Users.GetByIdAsync(userId, cancellationToken)
            ?? throw new NotFoundException(AppMessages.UserNotFound);

        return (user.Id, user.FullName);
    }

    #endregion
}
