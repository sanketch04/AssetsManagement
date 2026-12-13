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

public sealed class CategoryService : ICategoryService
{
    #region Fields

    private static readonly HashSet<string> ValidFieldTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "text", "number", "boolean", "select", "date"
    };

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        PropertyNameCaseInsensitive = true
    };

    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;
    private readonly ILogger<CategoryService> _logger;

    #endregion

    #region Constructor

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

    public async Task<PagedResult<CategoryDto>> GetPagedAsync(
        PagedRequest request,
        bool? isActive,
        CancellationToken cancellationToken = default)
    {
        var paged = await _unitOfWork.Categories.GetPagedAsync(request, isActive, cancellationToken);
        var items = paged.Items.Select(MapCategoryWithFields).ToList();

        return new PagedResult<CategoryDto>(items, paged.TotalCount, paged.Page, paged.PageSize);
    }

    public async Task<CategoryDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var category = await _unitOfWork.Categories.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.CategoryNotFound);

        return MapCategoryWithFields(category);
    }

    public async Task<IReadOnlyList<CategoryFieldDefinitionDto>> GetFieldTemplateAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        var category = await _unitOfWork.Categories.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.CategoryNotFound);

        return ParseAndValidateTemplate(category.FieldTemplateJson);
    }

    public async Task<CategoryDto> CreateAsync(CreateCategoryDto request, CancellationToken cancellationToken = default)
    {
        var trimmedName = request.Name.Trim();
        var normalizedCode = request.Code.Trim().ToUpperInvariant();

        await EnsureUniqueNameAndCodeAsync(trimmedName, normalizedCode, null, cancellationToken);

        var fields = ParseAndValidateTemplate(request.FieldTemplateJson);
        var category = _mapper.Map<Category>(request);
        category.FieldTemplateJson = JsonSerializer.Serialize(fields, JsonOptions);

        await _unitOfWork.Categories.AddAsync(category, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Category {CategoryId} ({CategoryCode}) created.", category.Id, category.Code);
        return MapCategoryWithFields(category);
    }

    public async Task<CategoryDto> UpdateAsync(int id, UpdateCategoryDto request, CancellationToken cancellationToken = default)
    {
        var category = await _unitOfWork.Categories.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.CategoryNotFound);

        var trimmedName = request.Name.Trim();
        var normalizedCode = request.Code.Trim().ToUpperInvariant();

        await EnsureUniqueNameAndCodeAsync(trimmedName, normalizedCode, id, cancellationToken);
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

    private async Task EnsureUniqueNameAndCodeAsync(
        string name,
        string code,
        int? excludeId,
        CancellationToken cancellationToken)
    {
        if (await _unitOfWork.Categories.NameExistsAsync(name, excludeId, cancellationToken))
        {
            throw new ConflictException(AppMessages.CategoryNameExists);
        }

        if (await _unitOfWork.Categories.CodeExistsAsync(code, excludeId, cancellationToken))
        {
            throw new ConflictException(AppMessages.CategoryCodeExists);
        }
    }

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

        var fields = DeserializeTemplate(json);
        var seenKeys = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        foreach (var field in fields)
        {
            ValidateSingleField(field, seenKeys);
        }

        return fields;
    }

    private static List<CategoryFieldDefinitionDto> DeserializeTemplate(string json)
    {
        try
        {
            return JsonSerializer.Deserialize<List<CategoryFieldDefinitionDto>>(json, JsonOptions)
                ?? throw new BusinessRuleException(AppMessages.InvalidFieldTemplateJson);
        }
        catch (JsonException)
        {
            throw new BusinessRuleException(AppMessages.InvalidFieldTemplateJson);
        }
    }

    private static void ValidateSingleField(CategoryFieldDefinitionDto field, HashSet<string> seenKeys)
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

        if (!ValidFieldTypes.Contains(field.Type))
        {
            throw new BusinessRuleException(AppMessages.InvalidFieldTypeInTemplate);
        }

        if (string.Equals(field.Type, "select", StringComparison.OrdinalIgnoreCase) &&
            (field.Options is null || field.Options.Count == 0))
        {
            throw new BusinessRuleException(AppMessages.InvalidFieldTemplateJson);
        }
    }

    #endregion
}
