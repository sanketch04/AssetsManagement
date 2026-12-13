using Assets.Common.Responses;
using Assets.Domain.Entities;
using Assets.Domain.Interfaces.Repositories;
using Assets.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Assets.Infrastructure.Repositories;

public sealed class CategoryRepository : GenericRepository<Category>, ICategoryRepository
{
    #region Constructor

    public CategoryRepository(AssetsDbContext dbContext) : base(dbContext)
    {
    }

    #endregion

    #region Public Methods

    public async Task<PagedResult<Category>> GetPagedAsync(
        PagedRequest request,
        bool? isActive,
        CancellationToken cancellationToken = default)
    {
        var query = DbSet.AsNoTracking().AsQueryable();

        if (isActive.HasValue)
        {
            query = query.Where(c => c.IsActive == isActive.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim();
            query = query.Where(c => c.Name.Contains(term) || c.Code.Contains(term));
        }

        query = ApplySorting(query, request.SortBy, request.SortDirection);

        var totalCount = await query.CountAsync(cancellationToken);
        var items = await query
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(cancellationToken);

        return new PagedResult<Category>(items, totalCount, request.Page, request.PageSize);
    }

    public Task<bool> NameExistsAsync(string name, int? excludeId = null, CancellationToken cancellationToken = default)
    {
        var normalized = name.Trim().ToLowerInvariant();
        return DbSet.AsNoTracking().AnyAsync(
            c => c.Name.ToLower() == normalized && (!excludeId.HasValue || c.Id != excludeId.Value),
            cancellationToken);
    }

    public Task<bool> CodeExistsAsync(string code, int? excludeId = null, CancellationToken cancellationToken = default)
    {
        var normalized = code.Trim().ToUpperInvariant();
        return DbSet.AsNoTracking().AnyAsync(
            c => c.Code.ToUpper() == normalized && (!excludeId.HasValue || c.Id != excludeId.Value),
            cancellationToken);
    }

    #endregion

    #region Private Methods

    private static IQueryable<Category> ApplySorting(IQueryable<Category> query, string? sortBy, string sortDirection)
    {
        var isAsc = string.Equals(sortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return sortBy?.Trim().ToLowerInvariant() switch
        {
            "code" => isAsc ? query.OrderBy(c => c.Code) : query.OrderByDescending(c => c.Code),
            "createdon" => isAsc ? query.OrderBy(c => c.CreatedOn) : query.OrderByDescending(c => c.CreatedOn),
            _ => isAsc ? query.OrderBy(c => c.Name) : query.OrderByDescending(c => c.Name)
        };
    }

    #endregion
}
