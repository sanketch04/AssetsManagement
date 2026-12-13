using Assets.Common.Responses;
using Assets.Domain.Dtos.Categories;

namespace Assets.Domain.Interfaces.Services;

/// <summary>
/// Manages asset categories and their dynamic specification templates.
/// </summary>
public interface ICategoryService
{
    #region Public Methods

    /// <summary>
    /// Returns a paginated list of asset categories.
    /// </summary>
    Task<PagedResult<CategoryDto>> GetPagedAsync(PagedRequest request, bool? isActive, CancellationToken cancellationToken = default);

    /// <summary>
    /// Retrieves a single category by ID.
    /// </summary>
    Task<CategoryDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>
    /// Returns the parsed dynamic specification field definitions for a category.
    /// </summary>
    Task<IReadOnlyList<CategoryFieldDefinitionDto>> GetFieldTemplateAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>
    /// Creates a new asset category.
    /// </summary>
    Task<CategoryDto> CreateAsync(CreateCategoryDto request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Updates an existing asset category.
    /// </summary>
    Task<CategoryDto> UpdateAsync(int id, UpdateCategoryDto request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Deactivates a category.
    /// </summary>
    Task DeactivateAsync(int id, CancellationToken cancellationToken = default);

    #endregion
}
