using Assets.Common.Responses;
using Assets.Domain.Dtos.Assignments;
using Assets.Domain.Entities;
using Assets.Domain.Interfaces.Repositories;
using Assets.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Assets.Infrastructure.Repositories;

public sealed class AssignmentRepository : GenericRepository<AssetAssignment>, IAssignmentRepository
{
    #region Constructor

    public AssignmentRepository(AssetsDbContext dbContext) : base(dbContext)
    {
    }

    #endregion

    #region Public Methods

    public Task<AssetAssignment?> GetByIdWithDetailsForUpdateAsync(int id, CancellationToken cancellationToken = default)
    {
        return DbSet
            .Include(a => a.Asset)
                .ThenInclude(asset => asset.Category)
            .Include(a => a.Asset)
                .ThenInclude(asset => asset.Client)
            .Include(a => a.Employee)
            .Include(a => a.AssignedByUser)
            .Include(a => a.CollectedByUser)
            .FirstOrDefaultAsync(a => a.Id == id, cancellationToken);
    }

    public Task<AssetAssignment?> GetByIdWithDetailsAsync(int id, CancellationToken cancellationToken = default)
    {
        return DbSet.AsNoTracking()
            .Include(a => a.Asset)
                .ThenInclude(asset => asset.Category)
            .Include(a => a.Asset)
                .ThenInclude(asset => asset.Client)
            .Include(a => a.Employee)
            .Include(a => a.AssignedByUser)
            .Include(a => a.CollectedByUser)
            .FirstOrDefaultAsync(a => a.Id == id, cancellationToken);
    }

    public Task<bool> HasActiveAssignmentForAssetAsync(int assetId, CancellationToken cancellationToken = default)
    {
        return DbSet.AsNoTracking()
            .AnyAsync(a => a.AssetId == assetId && a.ReturnedOn == null, cancellationToken);
    }

    public async Task<PagedResult<AssetAssignmentDto>> GetPagedAsync(
        AssignmentFilterRequest filter,
        CancellationToken cancellationToken = default)
    {
        var query = ApplyFilters(DbSet.AsNoTracking().WhereInScope(filter.Scope, filter.ClientId), filter);
        query = ApplySorting(query, filter.SortBy, filter.SortDirection);

        return await ProjectPagedAsync(query, filter.Page, filter.PageSize, cancellationToken);
    }

    public Task<PagedResult<AssetAssignmentDto>> GetByAssetIdAsync(
        int assetId,
        PagedRequest request,
        CancellationToken cancellationToken = default)
    {
        var query = DbSet.AsNoTracking()
            .Where(a => a.AssetId == assetId)
            .OrderByDescending(a => a.AssignedOn);

        return ProjectPagedAsync(query, request.Page, request.PageSize, cancellationToken);
    }

    public async Task<IReadOnlyList<AssetAssignment>> GetByEmployeeIdAsync(
        int employeeId,
        CancellationToken cancellationToken = default)
    {
        return await DbSet.AsNoTracking()
            .Include(a => a.Asset)
                .ThenInclude(asset => asset.Category)
            .Include(a => a.Asset)
                .ThenInclude(asset => asset.Client)
            .Where(a => a.EmployeeId == employeeId)
            .OrderByDescending(a => a.AssignedOn)
            .ToListAsync(cancellationToken);
    }

    #endregion

    #region Private Methods

    private static IQueryable<AssetAssignment> ApplyFilters(
        IQueryable<AssetAssignment> query,
        AssignmentFilterRequest filter)
    {
        if (filter.IsActive.HasValue)
        {
            query = filter.IsActive.Value
                ? query.Where(a => a.ReturnedOn == null)
                : query.Where(a => a.ReturnedOn != null);
        }

        if (filter.EmployeeId.HasValue)
        {
            query = query.Where(a => a.EmployeeId == filter.EmployeeId.Value);
        }

        if (filter.AssetId.HasValue)
        {
            query = query.Where(a => a.AssetId == filter.AssetId.Value);
        }

        if (filter.FromDate.HasValue)
        {
            query = query.Where(a => a.AssignedOn >= filter.FromDate.Value);
        }

        if (filter.ToDate.HasValue)
        {
            query = query.Where(a => a.AssignedOn <= filter.ToDate.Value);
        }

        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            var term = filter.Search.Trim();
            query = query.Where(a =>
                a.Asset.AssetTag.Contains(term) ||
                a.Asset.Name.Contains(term) ||
                a.Employee.FullName.Contains(term) ||
                a.Employee.EmployeeCode.Contains(term));
        }

        return query;
    }

    private static IQueryable<AssetAssignment> ApplySorting(
        IQueryable<AssetAssignment> query,
        string? sortBy,
        string sortDirection)
    {
        var isAsc = string.Equals(sortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return sortBy?.Trim().ToLowerInvariant() switch
        {
            "returnedon" => isAsc ? query.OrderBy(a => a.ReturnedOn) : query.OrderByDescending(a => a.ReturnedOn),
            "assettag" => isAsc ? query.OrderBy(a => a.Asset.AssetTag) : query.OrderByDescending(a => a.Asset.AssetTag),
            "fullname" => isAsc ? query.OrderBy(a => a.Employee.FullName) : query.OrderByDescending(a => a.Employee.FullName),
            _ => isAsc ? query.OrderBy(a => a.AssignedOn) : query.OrderByDescending(a => a.AssignedOn)
        };
    }

    private static async Task<PagedResult<AssetAssignmentDto>> ProjectPagedAsync(
        IQueryable<AssetAssignment> query,
        int page,
        int pageSize,
        CancellationToken cancellationToken)
    {
        var totalCount = await query.CountAsync(cancellationToken);
        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(a => new AssetAssignmentDto
            {
                Id = a.Id,
                AssetId = a.AssetId,
                AssetTag = a.Asset.AssetTag,
                AssetName = a.Asset.Name,
                CategoryName = a.Asset.Category.Name,
                IsClientAsset = a.Asset.ClientId != null,
                ClientName = a.Asset.Client != null ? a.Asset.Client.Name : null,
                EmployeeId = a.EmployeeId,
                EmployeeCode = a.Employee.EmployeeCode,
                EmployeeName = a.Employee.FullName,
                EmployeeDepartment = a.Employee.Department,
                AssignedByUserId = a.AssignedByUserId,
                AssignedByName = a.AssignedByUser.FullName,
                AssignedOn = a.AssignedOn,
                ConditionAtIssue = a.ConditionAtIssue,
                IssueRemarks = a.IssueRemarks,
                ReturnedOn = a.ReturnedOn,
                CollectedByUserId = a.CollectedByUserId,
                CollectedByName = a.CollectedByUser != null ? a.CollectedByUser.FullName : null,
                ConditionAtReturn = a.ConditionAtReturn,
                HasDamage = a.HasDamage,
                DamageNotes = a.DamageNotes,
                ReturnRemarks = a.ReturnRemarks,
                IsActive = a.ReturnedOn == null
            })
            .ToListAsync(cancellationToken);

        return new PagedResult<AssetAssignmentDto>(items, totalCount, page, pageSize);
    }

    #endregion
}
