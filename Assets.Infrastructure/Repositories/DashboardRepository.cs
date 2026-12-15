using Assets.Domain.Dtos.Dashboard;
using Assets.Domain.Dtos.History;
using Assets.Domain.Enums;
using Assets.Domain.Interfaces.Repositories;
using Assets.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Assets.Infrastructure.Repositories;

public sealed class DashboardRepository : IDashboardRepository
{
    #region Fields

    private readonly AssetsDbContext _dbContext;

    #endregion

    #region Constructor

    public DashboardRepository(AssetsDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    #endregion

    #region Public Methods

    public async Task<DashboardSummaryDto> GetSummaryAsync(
        DateTime utcNow,
        int? categoryId = null,
        CancellationToken cancellationToken = default)
    {
        const int warrantyWindowDays = 30;
        var today = utcNow.Date;
        var windowEnd = today.AddDays(warrantyWindowDays);

        var assetsQuery = _dbContext.Assets.AsNoTracking();
        if (categoryId.HasValue)
        {
            assetsQuery = assetsQuery.Where(a => a.CategoryId == categoryId.Value);
        }

        var assetBuckets = await assetsQuery
            .GroupBy(a => new { a.Status, a.CurrentCondition })
            .Select(g => new
            {
                g.Key.Status,
                g.Key.CurrentCondition,
                Count = g.Count(),
                TotalCost = g.Sum(a => a.Cost)
            })
            .ToListAsync(cancellationToken);

        var totalEmployees = await _dbContext.Employees
            .AsNoTracking()
            .CountAsync(e => e.IsActive, cancellationToken);

        var activeAssignmentsQuery = _dbContext.AssetAssignments
            .AsNoTracking()
            .Where(a => a.ReturnedOn == null);
        if (categoryId.HasValue)
        {
            activeAssignmentsQuery = activeAssignmentsQuery.Where(a => a.Asset.CategoryId == categoryId.Value);
        }

        var employeesHoldingAssets = await activeAssignmentsQuery
            .Select(a => a.EmployeeId)
            .Distinct()
            .CountAsync(cancellationToken);

        var categoryBreakdown = await GetCategoryBreakdownAsync(categoryId, cancellationToken);
        var warrantyStats = await GetWarrantySummaryAsync(today, windowEnd, categoryId, cancellationToken);
        var topDepartments = await GetTopDepartmentsAsync(categoryId, cancellationToken);
        var recentlyAssigned = await GetRecentlyAssignedAsync(categoryId, cancellationToken);
        var recentlyDamaged = await GetRecentlyDamagedReturnsAsync(categoryId, cancellationToken);
        var recentActivity = await GetRecentActivityAsync(categoryId, cancellationToken);

        var totals = new DashboardTotalsDto
        {
            TotalAssets = assetBuckets.Sum(b => b.Count),
            AvailableAssets = assetBuckets.Where(b => b.Status == AssetStatus.Available).Sum(b => b.Count),
            AssignedAssets = assetBuckets.Where(b => b.Status == AssetStatus.Assigned).Sum(b => b.Count),
            UnderRepairAssets = assetBuckets.Where(b => b.Status == AssetStatus.UnderRepair).Sum(b => b.Count),
            RetiredAssets = assetBuckets.Where(b => b.Status == AssetStatus.Retired).Sum(b => b.Count),
            DamagedAssets = assetBuckets
                .Where(b => b.CurrentCondition is AssetCondition.MinorDamage or AssetCondition.Damaged or AssetCondition.NotWorking)
                .Sum(b => b.Count),
            TotalEmployees = totalEmployees,
            EmployeesHoldingAssets = employeesHoldingAssets
        };

        var costs = new DashboardCostDto
        {
            TotalCost = assetBuckets.Sum(b => b.TotalCost),
            AssignedCost = assetBuckets.Where(b => b.Status == AssetStatus.Assigned).Sum(b => b.TotalCost),
            AvailableCost = assetBuckets.Where(b => b.Status == AssetStatus.Available).Sum(b => b.TotalCost),
            UnderRepairCost = assetBuckets.Where(b => b.Status == AssetStatus.UnderRepair).Sum(b => b.TotalCost),
            RetiredCost = assetBuckets.Where(b => b.Status == AssetStatus.Retired).Sum(b => b.TotalCost),
            DamagedAssetsCost = assetBuckets
                .Where(b => b.CurrentCondition is AssetCondition.MinorDamage or AssetCondition.Damaged or AssetCondition.NotWorking)
                .Sum(b => b.TotalCost)
        };

        var assetsByStatus = Enum.GetValues<AssetStatus>()
            .Select(status => new ChartSliceDto
            {
                Label = status.ToString(),
                Count = assetBuckets.Where(b => b.Status == status).Sum(b => b.Count)
            })
            .ToList();

        var assetsByCategory = categoryBreakdown
            .Select(c => new ChartSliceDto
            {
                Label = c.CategoryName,
                Count = c.Total
            })
            .ToList();

        return new DashboardSummaryDto
        {
            Totals = totals,
            Costs = costs,
            CategoryBreakdown = categoryBreakdown,
            AssetsByStatus = assetsByStatus,
            AssetsByCategory = assetsByCategory,
            WarrantyExpiringIn30DaysCount = warrantyStats.ExpiringCount,
            WarrantyExpiringSoon = warrantyStats.ExpiringSoon,
            WarrantyExpiredCount = warrantyStats.ExpiredCount,
            TopDepartments = topDepartments,
            RecentlyAssigned = recentlyAssigned,
            RecentlyCollectedWithDamage = recentlyDamaged,
            RecentActivity = recentActivity
        };
    }

    #endregion

    #region Private Methods

    private async Task<List<CategoryBreakdownItemDto>> GetCategoryBreakdownAsync(
        int? categoryId,
        CancellationToken cancellationToken)
    {
        var query = _dbContext.Categories
            .AsNoTracking()
            .Where(c => c.IsActive);

        if (categoryId.HasValue)
        {
            query = query.Where(c => c.Id == categoryId.Value);
        }

        return await query
            .Select(c => new CategoryBreakdownItemDto
            {
                CategoryId = c.Id,
                CategoryName = c.Name,
                CategoryCode = c.Code,
                Total = c.Assets.Count(),
                Available = c.Assets.Count(a => a.Status == AssetStatus.Available),
                InUse = c.Assets.Count(a => a.Status == AssetStatus.Assigned),
                UnderRepair = c.Assets.Count(a => a.Status == AssetStatus.UnderRepair),
                Retired = c.Assets.Count(a => a.Status == AssetStatus.Retired),
                TotalCost = c.Assets.Sum(a => (decimal?)a.Cost) ?? 0m
            })
            .OrderByDescending(c => c.Total)
            .ThenBy(c => c.CategoryName)
            .ToListAsync(cancellationToken);
    }

    private async Task<(int ExpiringCount, int ExpiredCount, List<WarrantyExpiringAssetDto> ExpiringSoon)> GetWarrantySummaryAsync(
        DateTime today,
        DateTime windowEnd,
        int? categoryId,
        CancellationToken cancellationToken)
    {
        var activeWithWarranty = _dbContext.Assets
            .AsNoTracking()
            .Where(a => a.Status != AssetStatus.Retired && a.WarrantyExpiryDate.HasValue);

        if (categoryId.HasValue)
        {
            activeWithWarranty = activeWithWarranty.Where(a => a.CategoryId == categoryId.Value);
        }

        var expiredCount = await activeWithWarranty
            .CountAsync(a => a.WarrantyExpiryDate!.Value.Date < today, cancellationToken);

        var expiringQuery = activeWithWarranty
            .Where(a => a.WarrantyExpiryDate!.Value.Date >= today && a.WarrantyExpiryDate!.Value.Date <= windowEnd);

        var expiringCount = await expiringQuery.CountAsync(cancellationToken);

        var expiringSoon = await expiringQuery
            .OrderBy(a => a.WarrantyExpiryDate)
            .Take(5)
            .Select(a => new WarrantyExpiringAssetDto
            {
                AssetId = a.Id,
                AssetTag = a.AssetTag,
                Name = a.Name,
                CategoryName = a.Category.Name,
                WarrantyExpiryDate = a.WarrantyExpiryDate!.Value,
                DaysRemaining = EF.Functions.DateDiffDay(today, a.WarrantyExpiryDate!.Value)
            })
            .ToListAsync(cancellationToken);

        return (expiringCount, expiredCount, expiringSoon);
    }

    private async Task<List<DepartmentUsageDto>> GetTopDepartmentsAsync(
        int? categoryId,
        CancellationToken cancellationToken)
    {
        var query = _dbContext.AssetAssignments
            .AsNoTracking()
            .Where(a => a.ReturnedOn == null);

        if (categoryId.HasValue)
        {
            query = query.Where(a => a.Asset.CategoryId == categoryId.Value);
        }

        return await query
            .GroupBy(a => a.Employee.Department)
            .Select(g => new DepartmentUsageDto
            {
                Department = g.Key,
                AssetsInUseCount = g.Count()
            })
            .OrderByDescending(d => d.AssetsInUseCount)
            .Take(5)
            .ToListAsync(cancellationToken);
    }

    private async Task<List<RecentAssignmentSummaryDto>> GetRecentlyAssignedAsync(
        int? categoryId,
        CancellationToken cancellationToken)
    {
        var query = _dbContext.AssetAssignments
            .AsNoTracking();

        if (categoryId.HasValue)
        {
            query = query.Where(a => a.Asset.CategoryId == categoryId.Value);
        }

        return await query
            .OrderByDescending(a => a.AssignedOn)
            .Take(5)
            .Select(a => new RecentAssignmentSummaryDto
            {
                AssignmentId = a.Id,
                AssetId = a.AssetId,
                AssetTag = a.Asset.AssetTag,
                AssetName = a.Asset.Name,
                EmployeeName = a.Employee.FullName,
                Department = a.Employee.Department,
                AssignedOn = a.AssignedOn
            })
            .ToListAsync(cancellationToken);
    }

    private async Task<List<RecentDamagedReturnDto>> GetRecentlyDamagedReturnsAsync(
        int? categoryId,
        CancellationToken cancellationToken)
    {
        var query = _dbContext.AssetAssignments
            .AsNoTracking()
            .Where(a => a.ReturnedOn != null && a.HasDamage);

        if (categoryId.HasValue)
        {
            query = query.Where(a => a.Asset.CategoryId == categoryId.Value);
        }

        return await query
            .OrderByDescending(a => a.ReturnedOn)
            .Take(5)
            .Select(a => new RecentDamagedReturnDto
            {
                AssignmentId = a.Id,
                AssetId = a.AssetId,
                AssetTag = a.Asset.AssetTag,
                AssetName = a.Asset.Name,
                EmployeeName = a.Employee.FullName,
                ReturnedOn = a.ReturnedOn!.Value,
                ConditionAtReturn = a.ConditionAtReturn!.Value,
                DamageNotes = a.DamageNotes
            })
            .ToListAsync(cancellationToken);
    }

    private async Task<List<AssetHistoryDto>> GetRecentActivityAsync(
        int? categoryId,
        CancellationToken cancellationToken)
    {
        var query = _dbContext.AssetHistories
            .AsNoTracking();

        if (categoryId.HasValue)
        {
            query = query.Where(h => h.Asset.CategoryId == categoryId.Value);
        }

        return await query
            .OrderByDescending(h => h.EventOn)
            .ThenByDescending(h => h.Id)
            .Take(10)
            .Select(h => new AssetHistoryDto
            {
                Id = h.Id,
                AssetId = h.AssetId,
                AssetTag = h.Asset.AssetTag,
                AssetName = h.Asset.Name,
                EventType = h.EventType,
                Description = h.Description,
                EmployeeId = h.EmployeeId,
                EmployeeName = h.Employee != null ? h.Employee.FullName : null,
                AssignmentId = h.AssignmentId,
                PerformedByUserId = h.PerformedByUserId,
                PerformedByName = h.PerformedByUser.FullName,
                EventOn = h.EventOn
            })
            .ToListAsync(cancellationToken);
    }

    #endregion
}
