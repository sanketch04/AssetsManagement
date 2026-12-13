using Assets.Common.Responses;
using Assets.Domain.Dtos.Employees;
using Assets.Domain.Entities;
using Assets.Domain.Interfaces.Repositories;
using Assets.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Assets.Infrastructure.Repositories;

public sealed class EmployeeRepository : GenericRepository<Employee>, IEmployeeRepository
{
    #region Constructor

    public EmployeeRepository(AssetsDbContext dbContext) : base(dbContext)
    {
    }

    #endregion

    #region Public Methods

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

    public async Task<IReadOnlyList<EmployeeLookupDto>> GetActiveDropdownAsync(CancellationToken cancellationToken = default)
    {
        return await DbSet.AsNoTracking()
            .Where(e => e.IsActive)
            .OrderBy(e => e.FullName)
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

    public async Task<string> GenerateNextEmployeeCodeAsync(CancellationToken cancellationToken = default)
    {
        const string prefix = "EMP-";

        // Ignore soft-delete filters so deleted employee codes are never reused.
        var existingCodes = await DbSet.IgnoreQueryFilters()
            .AsNoTracking()
            .Where(e => e.EmployeeCode.StartsWith(prefix))
            .Select(e => e.EmployeeCode)
            .ToListAsync(cancellationToken);

        var maxNumber = 0;
        foreach (var code in existingCodes)
        {
            var suffix = code.Substring(prefix.Length);
            if (int.TryParse(suffix, out var numericValue) && numericValue > maxNumber)
            {
                maxNumber = numericValue;
            }
        }

        return $"{prefix}{maxNumber + 1}";
    }

    public Task<bool> EmailExistsAsync(string email, int? excludeId = null, CancellationToken cancellationToken = default)
    {
        var normalized = email.Trim().ToLowerInvariant();
        return DbSet.AsNoTracking().AnyAsync(
            e => e.Email.ToLower() == normalized && (!excludeId.HasValue || e.Id != excludeId.Value),
            cancellationToken);
    }

    public Task<bool> HasActiveAssignmentsAsync(int employeeId, CancellationToken cancellationToken = default)
    {
        return DbContext.AssetAssignments.AsNoTracking()
            .AnyAsync(a => a.EmployeeId == employeeId && a.ReturnedOn == null, cancellationToken);
    }

    public Task<int> GetActiveAssignmentsCountAsync(int employeeId, CancellationToken cancellationToken = default)
    {
        return DbContext.AssetAssignments.AsNoTracking()
            .CountAsync(a => a.EmployeeId == employeeId && a.ReturnedOn == null, cancellationToken);
    }

    #endregion

    #region Private Methods

    private static IQueryable<Employee> ApplySorting(IQueryable<Employee> query, string? sortBy, string sortDirection)
    {
        var isAsc = string.Equals(sortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return sortBy?.Trim().ToLowerInvariant() switch
        {
            // Order by Id so numeric suffixes (EMP-2 before EMP-10) sort naturally.
            "employeecode" => isAsc ? query.OrderBy(e => e.Id) : query.OrderByDescending(e => e.Id),
            "department" => isAsc ? query.OrderBy(e => e.Department) : query.OrderByDescending(e => e.Department),
            "email" => isAsc ? query.OrderBy(e => e.Email) : query.OrderByDescending(e => e.Email),
            "createdon" => isAsc ? query.OrderBy(e => e.CreatedOn) : query.OrderByDescending(e => e.CreatedOn),
            _ => isAsc ? query.OrderBy(e => e.FullName) : query.OrderByDescending(e => e.FullName)
        };
    }

    #endregion
}
