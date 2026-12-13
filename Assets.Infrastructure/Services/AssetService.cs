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

/// <summary>
/// Implements asset management lifecycle, concurrent-safe tag generation, spec validation, repair, and retirement.
/// </summary>
public sealed class AssetService : IAssetService
{
    #region Fields

    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUserService _currentUserService;
    private readonly IClock _clock;
    private readonly IMapper _mapper;
    private readonly ILogger<AssetService> _logger;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="AssetService"/>.
    /// </summary>
    public AssetService(
        IUnitOfWork unitOfWork,
        ICurrentUserService currentUserService,
        IClock clock,
        IMapper mapper,
        ILogger<AssetService> logger)
    {
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
        _clock = clock;
        _mapper = mapper;
        _logger = logger;
    }

    #endregion

    #region Public Methods

    /// <inheritdoc />
    public Task<PagedResult<AssetListDto>> GetPagedAsync(
        AssetFilterRequest filter,
        CancellationToken cancellationToken = default)
    {
        return _unitOfWork.Assets.GetPagedAsync(filter, cancellationToken);
    }

    /// <inheritdoc />
    public async Task<AssetDetailDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var asset = await _unitOfWork.Assets.GetDetailByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.AssetNotFound);

        return MapDetailDto(asset);
    }

    /// <inheritdoc />
    public async Task<AssetDetailDto> CreateAsync(CreateAssetDto request, CancellationToken cancellationToken = default)
    {
        var category = await GetActiveCategoryAsync(request.CategoryId, cancellationToken);
        var serialNumber = NormalizeSerialNumber(request.SerialNumber);

        await ValidateSerialNumberAsync(serialNumber, category.RequiresSerialNumber, null, cancellationToken);
        var normalizedSpecs = AssetSpecValidator.ValidateAndNormalize(request.SpecsJson, category.FieldTemplateJson);

        var (actorId, actorName) = await GetActorInfoAsync(cancellationToken);

        for (var attempt = 1; attempt <= DashboardConstants.MaxAssetTagGenerationRetries; attempt++)
        {
            var asset = _mapper.Map<Asset>(request);
            asset.SerialNumber = serialNumber;
            asset.SpecsJson = normalizedSpecs;
            asset.Status = AssetStatus.Available;
            asset.AssetTag = await _unitOfWork.Assets.GenerateNextAssetTagAsync(category.Code, cancellationToken);

            try
            {
                await _unitOfWork.ExecuteInTransactionAsync(async ct =>
                {
                    await _unitOfWork.Assets.AddAsync(asset, ct);
                    await _unitOfWork.SaveChangesAsync(ct);

                    var history = new AssetHistory
                    {
                        AssetId = asset.Id,
                        EventType = AssetHistoryEventType.Created,
                        Description = string.Format(AppMessages.HistoryAssetCreated, asset.Name, asset.AssetTag, actorName),
                        PerformedByUserId = actorId,
                        EventOn = _clock.UtcNow
                    };

                    await _unitOfWork.AssetHistory.AddAsync(history, ct);
                    await _unitOfWork.SaveChangesAsync(ct);
                }, cancellationToken);

                _logger.LogInformation(
                    "Asset {AssetId} ({AssetTag}) created in category {CategoryCode} by user {UserId}.",
                    asset.Id,
                    asset.AssetTag,
                    category.Code,
                    actorId);

                return await GetByIdAsync(asset.Id, cancellationToken);
            }
            catch (DbUpdateException) when (attempt < DashboardConstants.MaxAssetTagGenerationRetries)
            {
                // Clear failed tracked entities and retry tag generation if a concurrent insert claimed the same tag.
                _unitOfWork.ClearTracker();
                _logger.LogWarning("Concurrent asset tag collision on attempt {Attempt} for category {CategoryCode}.", attempt, category.Code);
            }
        }

        throw new ConflictException(AppMessages.ConcurrencyRetryExhausted);
    }

    /// <inheritdoc />
    public async Task<AssetDetailDto> UpdateAsync(int id, UpdateAssetDto request, CancellationToken cancellationToken = default)
    {
        var asset = await _unitOfWork.Assets.GetWithCategoryForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.AssetNotFound);

        if (asset.Status == AssetStatus.Retired)
        {
            throw new BusinessRuleException(AppMessages.AssetRetiredCannotEdit);
        }

        var targetCategory = asset.Category;
        if (request.CategoryId != asset.CategoryId)
        {
            if (await _unitOfWork.Assets.HasAnyAssignmentHistoryAsync(id, cancellationToken))
            {
                throw new BusinessRuleException(AppMessages.AssetCategoryLockedWithHistory);
            }

            targetCategory = await GetActiveCategoryAsync(request.CategoryId, cancellationToken);
        }

        var serialNumber = NormalizeSerialNumber(request.SerialNumber);
        await ValidateSerialNumberAsync(serialNumber, targetCategory.RequiresSerialNumber, id, cancellationToken);
        var normalizedSpecs = AssetSpecValidator.ValidateAndNormalize(request.SpecsJson, targetCategory.FieldTemplateJson);

        var (actorId, actorName) = await GetActorInfoAsync(cancellationToken);

        if (request.RowVersion.Length > 0)
        {
            asset.RowVersion = request.RowVersion;
        }

        asset.SerialNumber = serialNumber;
        asset.Name = request.Name.Trim();
        asset.Brand = request.Brand.Trim();
        asset.Model = request.Model.Trim();
        asset.CategoryId = targetCategory.Id;
        asset.PurchaseDate = request.PurchaseDate;
        asset.Cost = request.Cost;
        asset.WarrantyExpiryDate = request.WarrantyExpiryDate;
        asset.Location = request.Location.Trim();
        asset.CurrentCondition = request.CurrentCondition;
        asset.SpecsJson = normalizedSpecs;
        asset.Notes = string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim();

        var history = new AssetHistory
        {
            AssetId = asset.Id,
            EventType = AssetHistoryEventType.Updated,
            Description = string.Format(AppMessages.HistoryAssetUpdated, asset.Name, asset.AssetTag, actorName),
            PerformedByUserId = actorId,
            EventOn = _clock.UtcNow
        };

        try
        {
            await _unitOfWork.AssetHistory.AddAsync(history, cancellationToken);
            await _unitOfWork.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateConcurrencyException)
        {
            throw new ConflictException(AppMessages.AssetConcurrencyConflict);
        }

        _logger.LogInformation("Asset {AssetId} ({AssetTag}) updated by user {UserId}.", asset.Id, asset.AssetTag, actorId);

        return await GetByIdAsync(asset.Id, cancellationToken);
    }

    /// <inheritdoc />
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

        _logger.LogInformation(
            "Asset {AssetId} ({AssetTag}) soft-deleted by user {UserId}.",
            asset.Id,
            asset.AssetTag,
            _currentUserService.UserId);
    }

    /// <inheritdoc />
    public async Task<AssetDetailDto> RetireAsync(
        int id,
        AssetRetireRequestDto request,
        CancellationToken cancellationToken = default)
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

        var history = new AssetHistory
        {
            AssetId = asset.Id,
            EventType = AssetHistoryEventType.Retired,
            Description = string.Format(AppMessages.HistoryAssetRetired, actorName, request.Reason.Trim()),
            PerformedByUserId = actorId,
            EventOn = _clock.UtcNow
        };

        await _unitOfWork.AssetHistory.AddAsync(history, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Asset {AssetId} ({AssetTag}) retired by user {UserId}.", asset.Id, asset.AssetTag, actorId);

        return await GetByIdAsync(asset.Id, cancellationToken);
    }

    /// <inheritdoc />
    public async Task<AssetDetailDto> SendToRepairAsync(
        int id,
        AssetSendToRepairDto request,
        CancellationToken cancellationToken = default)
    {
        var asset = await _unitOfWork.Assets.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.AssetNotFound);

        if (asset.Status != AssetStatus.Available)
        {
            throw new BusinessRuleException(AppMessages.AssetCannotSendToRepair);
        }

        var (actorId, actorName) = await GetActorInfoAsync(cancellationToken);

        asset.Status = AssetStatus.UnderRepair;

        var history = new AssetHistory
        {
            AssetId = asset.Id,
            EventType = AssetHistoryEventType.SentToRepair,
            Description = string.Format(AppMessages.HistorySentToRepair, actorName, request.Reason.Trim()),
            PerformedByUserId = actorId,
            EventOn = _clock.UtcNow
        };

        await _unitOfWork.AssetHistory.AddAsync(history, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Asset {AssetId} ({AssetTag}) sent to repair by user {UserId}.", asset.Id, asset.AssetTag, actorId);

        return await GetByIdAsync(asset.Id, cancellationToken);
    }

    /// <inheritdoc />
    public async Task<AssetDetailDto> MarkRepairedAsync(
        int id,
        AssetMarkRepairedDto request,
        CancellationToken cancellationToken = default)
    {
        var asset = await _unitOfWork.Assets.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.AssetNotFound);

        if (asset.Status != AssetStatus.UnderRepair)
        {
            throw new BusinessRuleException(AppMessages.AssetCannotMarkRepaired);
        }

        if (request.Condition is not (AssetCondition.New or AssetCondition.Good))
        {
            throw new BusinessRuleException(AppMessages.AssetRepairedConditionInvalid);
        }

        var (actorId, actorName) = await GetActorInfoAsync(cancellationToken);

        asset.Status = AssetStatus.Available;
        asset.CurrentCondition = request.Condition;

        var notesText = string.IsNullOrWhiteSpace(request.Notes) ? AppMessages.HistoryNoRemarks : request.Notes.Trim();
        var history = new AssetHistory
        {
            AssetId = asset.Id,
            EventType = AssetHistoryEventType.Repaired,
            Description = string.Format(AppMessages.HistoryMarkedRepaired, actorName, request.Condition, notesText),
            PerformedByUserId = actorId,
            EventOn = _clock.UtcNow
        };

        await _unitOfWork.AssetHistory.AddAsync(history, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Asset {AssetId} ({AssetTag}) marked repaired by user {UserId}.", asset.Id, asset.AssetTag, actorId);

        return await GetByIdAsync(asset.Id, cancellationToken);
    }

    /// <inheritdoc />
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

    /// <inheritdoc />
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
