using Assets.Common.Constants;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Employees;
using Assets.Domain.Entities;
using Assets.Domain.Interfaces.Repositories;
using Assets.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Assets.Infrastructure.Repositories;

/// <summary>
/// EF Core repository for <see cref="Employee"/> entities.
/// </summary>
public sealed class EmployeeRepository : GenericRepository<Employee>, IEmployeeRepository
{
    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="EmployeeRepository"/>.
    /// </summary>
    public EmployeeRepository(AssetsDbContext dbContext) : base(dbContext)
    {
    }

    #endregion

    #region Public Methods

    /// <inheritdoc />
    public async Task<PagedResult<EmployeeDto>> GetPagedAsync(
        PagedRequest request,
        string? department,
        bool? isActive,
        CancellationToken cancellationToken = default)
    {
        var query = DbSet.AsNoTracking().AsQueryable();

        if (isActive.HasValue)
        {
            query = query.Where(e => e.IsActive == isActive.Value);
        }

        if (!string.IsNullOrWhiteSpace(department))
        {
            var dept = department.Trim();
            query = query.Where(e => e.Department == dept);
        }

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim();
            query = query.Where(e =>
                e.FullName.Contains(term) ||
                e.EmployeeCode.Contains(term) ||
                e.Email.Contains(term) ||
                e.Department.Contains(term));
        }

        query = ApplySorting(query, request.SortBy, request.SortDirection);

        var totalCount = await query.CountAsync(cancellationToken);
        var items = await query
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(e => new EmployeeDto
            {
                Id = e.Id,
                EmployeeCode = e.EmployeeCode,
                FullName = e.FullName,
                Email = e.Email,
                Phone = e.Phone,
                Department = e.Department,
                Designation = e.Designation,
                IsActive = e.IsActive,
                ActiveAssetsCount = e.Assignments.Count(a => a.ReturnedOn == null),
                CreatedOn = e.CreatedOn
            })
            .ToListAsync(cancellationToken);

        return new PagedResult<EmployeeDto>(items, totalCount, request.Page, request.PageSize);
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<EmployeeLookupDto>> SearchActiveAsync(
        string queryText,
        int limit,
        CancellationToken cancellationToken = default)
    {
        var query = DbSet.AsNoTracking().Where(e => e.IsActive);

        if (!string.IsNullOrWhiteSpace(queryText))
        {
            var term = queryText.Trim();
            query = query.Where(e =>
                e.FullName.Contains(term) ||
                e.EmployeeCode.Contains(term) ||
                e.Email.Contains(term));
        }

        return await query
            .OrderBy(e => e.FullName)
            .Take(limit)
            .Select(e => new EmployeeLookupDto
            {
                Id = e.Id,
                EmployeeCode = e.EmployeeCode,
                FullName = e.FullName,
                Email = e.Email,
                Department = e.Department,
                Designation = e.Designation
            })
            .ToListAsync(cancellationToken);
    }

    /// <inheritdoc />
    public Task<bool> EmployeeCodeExistsAsync(
        string employeeCode,
        int? excludeId = null,
        CancellationToken cancellationToken = default)
    {
        var normalized = employeeCode.Trim().ToUpperInvariant();
        return DbSet.AsNoTracking().AnyAsync(
            e => e.EmployeeCode.ToUpper() == normalized && (!excludeId.HasValue || e.Id != excludeId.Value),
            cancellationToken);
    }

    /// <inheritdoc />
    public Task<bool> EmailExistsAsync(string email, int? excludeId = null, CancellationToken cancellationToken = default)
    {
        var normalized = email.Trim().ToLowerInvariant();
        return DbSet.AsNoTracking().AnyAsync(
            e => e.Email.ToLower() == normalized && (!excludeId.HasValue || e.Id != excludeId.Value),
            cancellationToken);
    }

    /// <inheritdoc />
    public Task<bool> HasActiveAssignmentsAsync(int employeeId, CancellationToken cancellationToken = default)
    {
        return DbContext.AssetAssignments.AsNoTracking()
            .AnyAsync(a => a.EmployeeId == employeeId && a.ReturnedOn == null, cancellationToken);
    }

    /// <inheritdoc />
    public Task<int> GetActiveAssignmentsCountAsync(int employeeId, CancellationToken cancellationToken = default)
    {
        return DbContext.AssetAssignments.AsNoTracking()
            .CountAsync(a => a.EmployeeId == employeeId && a.ReturnedOn == null, cancellationToken);
    }

    #endregion

    #region Private Methods

    private static IQueryable<Employee> ApplySorting(IQueryable<Employee> query, string? sortBy, string sortDirection)
    {
        var isAsc = string.Equals(sortDirection, PaginationDefaults.Ascending, StringComparison.OrdinalIgnoreCase);

        return sortBy?.Trim().ToLowerInvariant() switch
        {
            SortFields.EmployeeCode => isAsc ? query.OrderBy(e => e.EmployeeCode) : query.OrderByDescending(e => e.EmployeeCode),
            SortFields.Department => isAsc ? query.OrderBy(e => e.Department) : query.OrderByDescending(e => e.Department),
            SortFields.Email => isAsc ? query.OrderBy(e => e.Email) : query.OrderByDescending(e => e.Email),
            SortFields.CreatedOn => isAsc ? query.OrderBy(e => e.CreatedOn) : query.OrderByDescending(e => e.CreatedOn),
            _ => isAsc ? query.OrderBy(e => e.FullName) : query.OrderByDescending(e => e.FullName)
        };
    }

    #endregion
}
