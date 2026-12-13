using Assets.Common.Responses;
using Assets.Domain.Entities;
using Assets.Domain.Enums;
using Assets.Domain.Interfaces.Repositories;
using Assets.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Assets.Infrastructure.Repositories;

public sealed class UserRepository : GenericRepository<User>, IUserRepository
{
    #region Constructor

    public UserRepository(AssetsDbContext dbContext) : base(dbContext)
    {
    }

    #endregion

    #region Public Methods

    public Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken = default)
    {
        var normalized = email.Trim().ToLowerInvariant();
        return DbSet.AsNoTracking()
            .FirstOrDefaultAsync(u => u.Email.ToLower() == normalized, cancellationToken);
    }

    public Task<User?> GetByEmailForUpdateAsync(string email, CancellationToken cancellationToken = default)
    {
        var normalized = email.Trim().ToLowerInvariant();
        return DbSet.FirstOrDefaultAsync(u => u.Email.ToLower() == normalized, cancellationToken);
    }

    public async Task<PagedResult<User>> GetPagedAsync(PagedRequest request, CancellationToken cancellationToken = default)
    {
        var query = DbSet.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim();
            query = query.Where(u => u.FullName.Contains(term) || u.Email.Contains(term));
        }

        query = ApplySorting(query, request.SortBy, request.SortDirection);

        var totalCount = await query.CountAsync(cancellationToken);
        var items = await query
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(cancellationToken);

        return new PagedResult<User>(items, totalCount, request.Page, request.PageSize);
    }

    public Task<int> CountActiveSuperAdminsAsync(CancellationToken cancellationToken = default)
    {
        return DbSet.AsNoTracking()
            .CountAsync(u => u.Role == UserRole.SuperAdmin && u.IsActive, cancellationToken);
    }

    #endregion

    #region Private Methods

    private static IQueryable<User> ApplySorting(IQueryable<User> query, string? sortBy, string sortDirection)
    {
        var isAsc = string.Equals(sortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return sortBy?.Trim().ToLowerInvariant() switch
        {
            "fullname" => isAsc ? query.OrderBy(u => u.FullName) : query.OrderByDescending(u => u.FullName),
            "email" => isAsc ? query.OrderBy(u => u.Email) : query.OrderByDescending(u => u.Email),
            "role" => isAsc ? query.OrderBy(u => u.Role) : query.OrderByDescending(u => u.Role),
            "createdon" => isAsc ? query.OrderBy(u => u.CreatedOn) : query.OrderByDescending(u => u.CreatedOn),
            _ => isAsc ? query.OrderBy(u => u.Id) : query.OrderByDescending(u => u.Id)
        };
    }

    #endregion
}
