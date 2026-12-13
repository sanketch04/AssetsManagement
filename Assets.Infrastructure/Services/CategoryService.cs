using System.Text.Json;
using Assets.Common.Constants;
using Assets.Common.Exceptions;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Categories;
using Assets.Domain.Entities;
using Assets.Domain.Interfaces.Repositories;
using Assets.Domain.Interfaces.Services;
using AutoMapper;
using Microsoft.Extensions.Logging;

namespace Assets.Infrastructure.Services;

/// <summary>
/// Manages asset categories and validates dynamic field templates.
/// </summary>
public sealed class CategoryService : ICategoryService
{
    #region Fields

    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;
    private readonly ILogger<CategoryService> _logger;

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        PropertyNameCaseInsensitive = true
    };

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="CategoryService"/>.
    /// </summary>
    public CategoryService(
        IUnitOfWork unitOfWork,
        IMapper mapper,
        ILogger<CategoryService> logger)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
        _logger = logger;
    }

    #endregion

    #region Public Methods

    /// <inheritdoc />
    public async Task<PagedResult<CategoryDto>> GetPagedAsync(
        PagedRequest request,
        bool? isActive,
        CancellationToken cancellationToken = default)
    {
        var paged = await _unitOfWork.Categories.GetPagedAsync(request, isActive, cancellationToken);
        var items = paged.Items.Select(MapCategoryWithFields).ToList();

        return new PagedResult<CategoryDto>(items, paged.TotalCount, paged.Page, paged.PageSize);
    }

    /// <inheritdoc />
    public async Task<CategoryDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var category = await _unitOfWork.Categories.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.CategoryNotFound);

        return MapCategoryWithFields(category);
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<CategoryFieldDefinitionDto>> GetFieldTemplateAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        var category = await _unitOfWork.Categories.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.CategoryNotFound);

        return ParseAndValidateTemplate(category.FieldTemplateJson);
    }

    /// <inheritdoc />
    public async Task<CategoryDto> CreateAsync(CreateCategoryDto request, CancellationToken cancellationToken = default)
    {
        var trimmedName = request.Name.Trim();
        var normalizedCode = request.Code.Trim().ToUpperInvariant();

        if (await _unitOfWork.Categories.NameExistsAsync(trimmedName, null, cancellationToken))
        {
            throw new ConflictException(AppMessages.CategoryNameExists);
        }

        if (await _unitOfWork.Categories.CodeExistsAsync(normalizedCode, null, cancellationToken))
        {
            throw new ConflictException(AppMessages.CategoryCodeExists);
        }

        var fields = ParseAndValidateTemplate(request.FieldTemplateJson);

        var category = _mapper.Map<Category>(request);
        category.FieldTemplateJson = JsonSerializer.Serialize(fields, JsonOptions);

        await _unitOfWork.Categories.AddAsync(category, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Category {CategoryId} ({CategoryCode}) created.", category.Id, category.Code);

        return MapCategoryWithFields(category);
    }

    /// <inheritdoc />
    public async Task<CategoryDto> UpdateAsync(int id, UpdateCategoryDto request, CancellationToken cancellationToken = default)
    {
        var category = await _unitOfWork.Categories.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.CategoryNotFound);

        var trimmedName = request.Name.Trim();
        var normalizedCode = request.Code.Trim().ToUpperInvariant();

        if (await _unitOfWork.Categories.NameExistsAsync(trimmedName, id, cancellationToken))
        {
            throw new ConflictException(AppMessages.CategoryNameExists);
        }

        if (await _unitOfWork.Categories.CodeExistsAsync(normalizedCode, id, cancellationToken))
        {
            throw new ConflictException(AppMessages.CategoryCodeExists);
        }

        var fields = ParseAndValidateTemplate(request.FieldTemplateJson);

        category.Name = trimmedName;
        category.Code = normalizedCode;
        category.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();
        category.RequiresSerialNumber = request.RequiresSerialNumber;
        category.FieldTemplateJson = JsonSerializer.Serialize(fields, JsonOptions);
        category.IsActive = request.IsActive;

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Category {CategoryId} ({CategoryCode}) updated.", category.Id, category.Code);

        return MapCategoryWithFields(category);
    }

    /// <inheritdoc />
    public async Task DeactivateAsync(int id, CancellationToken cancellationToken = default)
    {
        var category = await _unitOfWork.Categories.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.CategoryNotFound);

        category.IsActive = false;
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Category {CategoryId} deactivated.", category.Id);
    }

    #endregion

    #region Private Methods

    private CategoryDto MapCategoryWithFields(Category category)
    {
        var dto = _mapper.Map<CategoryDto>(category);
        dto.Fields = ParseTemplateSafe(category.FieldTemplateJson);
        return dto;
    }

    private static IReadOnlyList<CategoryFieldDefinitionDto> ParseTemplateSafe(string json)
    {
        try
        {
            return string.IsNullOrWhiteSpace(json)
                ? []
                : JsonSerializer.Deserialize<List<CategoryFieldDefinitionDto>>(json, JsonOptions) ?? [];
        }
        catch (JsonException)
        {
            return [];
        }
    }

    private static List<CategoryFieldDefinitionDto> ParseAndValidateTemplate(string json)
    {
        if (string.IsNullOrWhiteSpace(json))
        {
            return [];
        }

        List<CategoryFieldDefinitionDto>? fields;
        try
        {
            fields = JsonSerializer.Deserialize<List<CategoryFieldDefinitionDto>>(json, JsonOptions);
        }
        catch (JsonException)
        {
            throw new BusinessRuleException(AppMessages.InvalidFieldTemplateJson);
        }

        if (fields is null)
        {
            throw new BusinessRuleException(AppMessages.InvalidFieldTemplateJson);
        }

        var seenKeys = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var field in fields)
        {
            if (string.IsNullOrWhiteSpace(field.Key) || string.IsNullOrWhiteSpace(field.Label))
            {
                throw new BusinessRuleException(AppMessages.InvalidFieldTemplateJson);
            }

            field.Key = field.Key.Trim();
            field.Label = field.Label.Trim();
            field.Type = field.Type.Trim().ToLowerInvariant();

            if (!seenKeys.Add(field.Key))
            {
                throw new BusinessRuleException(AppMessages.DuplicateFieldKeyInTemplate);
            }

            if (!CategoryFieldTypes.All.Contains(field.Type))
            {
                throw new BusinessRuleException(AppMessages.InvalidFieldTypeInTemplate);
            }

            if (string.Equals(field.Type, CategoryFieldTypes.Select, StringComparison.OrdinalIgnoreCase) &&
                (field.Options is null || field.Options.Count == 0))
            {
                throw new BusinessRuleException(AppMessages.InvalidFieldTemplateJson);
            }
        }

        return fields;
    }

    #endregion
}
