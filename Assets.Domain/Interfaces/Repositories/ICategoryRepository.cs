using Assets.Common.Responses;
using Assets.Domain.Entities;

namespace Assets.Domain.Interfaces.Repositories;

/// <summary>
/// Data-access contract for asset categories.
/// </summary>
public interface ICategoryRepository : IGenericRepository<Category>
{
    #region Public Methods

    /// <summary>
    /// Returns a paginated, searchable list of categories.
    /// </summary>
    Task<PagedResult<Category>> GetPagedAsync(PagedRequest request, bool? isActive, CancellationToken cancellationToken = default);

    /// <summary>
    /// Checks whether a category with the given name already exists (optionally excluding a category ID).
    /// </summary>
    Task<bool> NameExistsAsync(string name, int? excludeId = null, CancellationToken cancellationToken = default);

    /// <summary>
    /// Checks whether a category with the given short code already exists (optionally excluding a category ID).
    /// </summary>
    Task<bool> CodeExistsAsync(string code, int? excludeId = null, CancellationToken cancellationToken = default);

    #endregion
}
