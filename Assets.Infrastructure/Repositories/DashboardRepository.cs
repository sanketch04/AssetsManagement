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
        AssetScope scope = AssetScope.Company,
        int? categoryId = null,
        CancellationToken cancellationToken = default)
    {
        const int warrantyWindowDays = 30;
        var today = utcNow.Date;
        var windowEnd = today.AddDays(warrantyWindowDays);

        var assetsQuery = _dbContext.Assets.AsNoTracking().WhereInScope(scope);
        if (categoryId.HasValue)
        {
            assetsQuery = assetsQuery.Where(a => a.CategoryId == categoryId.Value);
        }

        // Single grouped asset scan derives totals, costs, category/client breakdowns, and warranty counts.
        var groupedAssets = await assetsQuery
            .GroupBy(a => new { a.CategoryId, a.ClientId, a.Status, a.CurrentCondition })
            .Select(g => new
            {
                g.Key.CategoryId,
                g.Key.ClientId,
                g.Key.Status,
                g.Key.CurrentCondition,
                Count = g.Count(),
                TotalCost = g.Sum(a => a.Cost),
                ExpiredWarrantyCount = g.Count(a =>
                    a.Status != AssetStatus.Retired &&
                    a.WarrantyExpiryDate.HasValue &&
                    a.WarrantyExpiryDate.Value.Date < today),
                ExpiringWarrantyCount = g.Count(a =>
                    a.Status != AssetStatus.Retired &&
                    a.WarrantyExpiryDate.HasValue &&
                    a.WarrantyExpiryDate.Value.Date >= today &&
                    a.WarrantyExpiryDate.Value.Date <= windowEnd)
            })
            .ToListAsync(cancellationToken);

        var lookupData = await GetLookupDataAsync(scope, categoryId, cancellationToken);
        var employeeStats = await GetEmployeeAndDepartmentStatsAsync(scope, categoryId, cancellationToken);
        var warrantyExpiringSoon = await GetWarrantyExpiringSoonAsync(today, windowEnd, scope, categoryId, cancellationToken);
        var (recentlyAssigned, recentlyDamaged) = await GetRecentAssignmentsAndDamagedAsync(scope, categoryId, cancellationToken);
        var recentActivity = await GetRecentActivityAsync(scope, categoryId, cancellationToken);

        var categoryStatsById = groupedAssets
            .GroupBy(b => b.CategoryId)
            .ToDictionary(
                g => g.Key,
                g => new
                {
                    Total = g.Sum(x => x.Count),
                    Available = g.Where(x => x.Status == AssetStatus.Available).Sum(x => x.Count),
                    InUse = g.Where(x => x.Status == AssetStatus.Assigned).Sum(x => x.Count),
                    UnderRepair = g.Where(x => x.Status == AssetStatus.UnderRepair).Sum(x => x.Count),
                    Retired = g.Where(x => x.Status == AssetStatus.Retired).Sum(x => x.Count),
                    TotalCost = g.Sum(x => x.TotalCost),
                    AssignedCost = g.Where(x => x.Status == AssetStatus.Assigned).Sum(x => x.TotalCost),
                    AvailableCost = g.Where(x => x.Status == AssetStatus.Available).Sum(x => x.TotalCost),
                    UnderRepairCost = g.Where(x => x.Status == AssetStatus.UnderRepair).Sum(x => x.TotalCost),
                    RetiredCost = g.Where(x => x.Status == AssetStatus.Retired).Sum(x => x.TotalCost),
                    DamagedCost = g.Where(x => IsDamagedCondition(x.CurrentCondition)).Sum(x => x.TotalCost)
                });

        var categoryBreakdown = lookupData.Categories
            .Select(c =>
            {
                var stats = categoryStatsById.GetValueOrDefault(c.Id);
                return new CategoryBreakdownItemDto
                {
                    CategoryId = c.Id,
                    CategoryName = c.Name,
                    CategoryCode = c.Code,
                    Total = stats?.Total ?? 0,
                    Available = stats?.Available ?? 0,
                    InUse = stats?.InUse ?? 0,
                    UnderRepair = stats?.UnderRepair ?? 0,
                    Retired = stats?.Retired ?? 0,
                    TotalCost = stats?.TotalCost ?? 0m,
                    AssignedCost = stats?.AssignedCost ?? 0m,
                    AvailableCost = stats?.AvailableCost ?? 0m,
                    UnderRepairCost = stats?.UnderRepairCost ?? 0m,
                    RetiredCost = stats?.RetiredCost ?? 0m,
                    DamagedCost = stats?.DamagedCost ?? 0m
                };
            })
            .OrderByDescending(c => c.Total)
            .ThenBy(c => c.CategoryName)
            .ToList();

        var totalClients = 0;
        IReadOnlyList<ClientAssetSummaryDto> assetsByClient = [];
        if (scope == AssetScope.Client)
        {
            var statsByClient = groupedAssets
                .Where(b => b.ClientId.HasValue)
                .GroupBy(b => b.ClientId!.Value)
                .ToDictionary(
                    g => g.Key,
                    g => new
                    {
                        Total = g.Sum(x => x.Count),
                        InUse = g.Where(x => x.Status == AssetStatus.Assigned).Sum(x => x.Count),
                        Available = g.Where(x => x.Status == AssetStatus.Available).Sum(x => x.Count),
                        UnderRepair = g.Where(x => x.Status == AssetStatus.UnderRepair).Sum(x => x.Count),
                        Retired = g.Where(x => x.Status == AssetStatus.Retired).Sum(x => x.Count)
                    });

            totalClients = lookupData.Clients.Count;
            assetsByClient = lookupData.Clients
                .Select(c =>
                {
                    var stats = statsByClient.GetValueOrDefault(c.Id);
                    return new ClientAssetSummaryDto
                    {
                        ClientId = c.Id,
                        ClientName = c.Name,
                        ClientCode = c.Code,
                        Total = stats?.Total ?? 0,
                        InUse = stats?.InUse ?? 0,
                        Available = stats?.Available ?? 0,
                        UnderRepair = stats?.UnderRepair ?? 0,
                        Retired = stats?.Retired ?? 0
                    };
                })
                .OrderByDescending(c => c.Total)
                .ThenBy(c => c.ClientName)
                .ToList();
        }

        var totals = new DashboardTotalsDto
        {
            TotalAssets = groupedAssets.Sum(b => b.Count),
            AvailableAssets = groupedAssets.Where(b => b.Status == AssetStatus.Available).Sum(b => b.Count),
            AssignedAssets = groupedAssets.Where(b => b.Status == AssetStatus.Assigned).Sum(b => b.Count),
            UnderRepairAssets = groupedAssets.Where(b => b.Status == AssetStatus.UnderRepair).Sum(b => b.Count),
            RetiredAssets = groupedAssets.Where(b => b.Status == AssetStatus.Retired).Sum(b => b.Count),
            DamagedAssets = groupedAssets.Where(b => IsDamagedCondition(b.CurrentCondition)).Sum(b => b.Count),
            TotalEmployees = employeeStats.TotalEmployees,
            EmployeesHoldingAssets = employeeStats.EmployeesHoldingAssets
        };

        var costs = new DashboardCostDto
        {
            TotalCost = groupedAssets.Sum(b => b.TotalCost),
            AssignedCost = groupedAssets.Where(b => b.Status == AssetStatus.Assigned).Sum(b => b.TotalCost),
            AvailableCost = groupedAssets.Where(b => b.Status == AssetStatus.Available).Sum(b => b.TotalCost),
            UnderRepairCost = groupedAssets.Where(b => b.Status == AssetStatus.UnderRepair).Sum(b => b.TotalCost),
            RetiredCost = groupedAssets.Where(b => b.Status == AssetStatus.Retired).Sum(b => b.TotalCost),
            DamagedAssetsCost = groupedAssets.Where(b => IsDamagedCondition(b.CurrentCondition)).Sum(b => b.TotalCost)
        };

        var assetsByStatus = Enum.GetValues<AssetStatus>()
            .Select(status => new ChartSliceDto
            {
                Label = status.ToString(),
                Count = groupedAssets.Where(b => b.Status == status).Sum(b => b.Count)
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
            WarrantyExpiringIn30DaysCount = groupedAssets.Sum(b => b.ExpiringWarrantyCount),
            WarrantyExpiringSoon = warrantyExpiringSoon,
            WarrantyExpiredCount = groupedAssets.Sum(b => b.ExpiredWarrantyCount),
            TopDepartments = employeeStats.TopDepartments,
            RecentlyAssigned = recentlyAssigned,
            RecentlyCollectedWithDamage = recentlyDamaged,
            RecentActivity = recentActivity,
            TotalClients = totalClients,
            AssetsByClient = assetsByClient
        };
    }

    #endregion

    #region Private Methods

    private static bool IsDamagedCondition(AssetCondition condition)
    {
        return condition is AssetCondition.MinorDamage or AssetCondition.Damaged or AssetCondition.NotWorking;
    }

    private async Task<(List<LookupRow> Categories, List<LookupRow> Clients)> GetLookupDataAsync(
        AssetScope scope,
        int? categoryId,
        CancellationToken cancellationToken)
    {
        var categoryQuery = _dbContext.Categories
            .AsNoTracking()
            .Where(c => c.IsActive);

        if (categoryId.HasValue)
        {
            categoryQuery = categoryQuery.Where(c => c.Id == categoryId.Value);
        }

        if (scope != AssetScope.Client)
        {
            var categoriesOnly = await categoryQuery
                .Select(c => new LookupRow { IsClient = false, Id = c.Id, Name = c.Name, Code = c.Code })
                .ToListAsync(cancellationToken);
            return (categoriesOnly, []);
        }

        var rows = await categoryQuery
            .Select(c => new LookupRow { IsClient = false, Id = c.Id, Name = c.Name, Code = c.Code })
            .Concat(_dbContext.Clients
                .AsNoTracking()
                .Where(cl => cl.IsActive)
                .Select(cl => new LookupRow { IsClient = true, Id = cl.Id, Name = cl.Name, Code = cl.Code }))
            .ToListAsync(cancellationToken);

        return (rows.Where(r => !r.IsClient).ToList(), rows.Where(r => r.IsClient).ToList());
    }

    private async Task<(int TotalEmployees, int EmployeesHoldingAssets, List<DepartmentUsageDto> TopDepartments)> GetEmployeeAndDepartmentStatsAsync(
        AssetScope scope,
        int? categoryId,
        CancellationToken cancellationToken)
    {
        var rows = await _dbContext.Employees
            .AsNoTracking()
            .Select(e => new
            {
                e.IsActive,
                e.Department,
                ActiveAssetCount = e.Assignments.Count(a =>
                    a.ReturnedOn == null &&
                    (scope == AssetScope.Client ? a.Asset.ClientId != null : a.Asset.ClientId == null) &&
                    (!categoryId.HasValue || a.Asset.CategoryId == categoryId.Value))
            })
            .ToListAsync(cancellationToken);

        var totalEmployees = rows.Count(e => e.IsActive);
        var employeesHolding = rows.Count(e => e.ActiveAssetCount > 0);
        var topDepartments = rows
            .Where(e => e.ActiveAssetCount > 0)
            .GroupBy(e => e.Department)
            .Select(g => new DepartmentUsageDto
            {
                Department = g.Key,
                AssetsInUseCount = g.Sum(x => x.ActiveAssetCount)
            })
            .OrderByDescending(d => d.AssetsInUseCount)
            .Take(5)
            .ToList();

        return (totalEmployees, employeesHolding, topDepartments);
    }

    private Task<List<WarrantyExpiringAssetDto>> GetWarrantyExpiringSoonAsync(
        DateTime today,
        DateTime windowEnd,
        AssetScope scope,
        int? categoryId,
        CancellationToken cancellationToken)
    {
        var query = _dbContext.Assets
            .AsNoTracking()
            .WhereInScope(scope)
            .Where(a =>
                a.Status != AssetStatus.Retired &&
                a.WarrantyExpiryDate.HasValue &&
                a.WarrantyExpiryDate.Value.Date >= today &&
                a.WarrantyExpiryDate.Value.Date <= windowEnd);

        if (categoryId.HasValue)
        {
            query = query.Where(a => a.CategoryId == categoryId.Value);
        }

        return query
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
    }

    private async Task<(List<RecentAssignmentSummaryDto> RecentlyAssigned, List<RecentDamagedReturnDto> RecentlyDamaged)> GetRecentAssignmentsAndDamagedAsync(
        AssetScope scope,
        int? categoryId,
        CancellationToken cancellationToken)
    {
        var query = _dbContext.AssetAssignments
            .AsNoTracking()
            .WhereInScope(scope);

        if (categoryId.HasValue)
        {
            query = query.Where(a => a.Asset.CategoryId == categoryId.Value);
        }

        var recentAssignedQuery = query
            .OrderByDescending(a => a.AssignedOn)
            .Take(5)
            .Select(a => new RecentAssignmentRow
            {
                IsDamagedRow = false,
                Id = a.Id,
                AssetId = a.AssetId,
                AssetTag = a.Asset.AssetTag,
                AssetName = a.Asset.Name,
                EmployeeName = a.Employee.FullName,
                Department = a.Employee.Department,
                AssignedOn = a.AssignedOn,
                ReturnedOn = a.ReturnedOn,
                ConditionAtReturn = a.ConditionAtReturn,
                DamageNotes = a.DamageNotes
            });

        var recentDamagedQuery = query
            .Where(a => a.ReturnedOn != null && a.HasDamage)
            .OrderByDescending(a => a.ReturnedOn)
            .Take(5)
            .Select(a => new RecentAssignmentRow
            {
                IsDamagedRow = true,
                Id = a.Id,
                AssetId = a.AssetId,
                AssetTag = a.Asset.AssetTag,
                AssetName = a.Asset.Name,
                EmployeeName = a.Employee.FullName,
                Department = a.Employee.Department,
                AssignedOn = a.AssignedOn,
                ReturnedOn = a.ReturnedOn,
                ConditionAtReturn = a.ConditionAtReturn,
                DamageNotes = a.DamageNotes
            });

        var combined = await recentAssignedQuery
            .Concat(recentDamagedQuery)
            .ToListAsync(cancellationToken);

        var recentlyAssigned = combined
            .Where(r => !r.IsDamagedRow)
            .Select(r => new RecentAssignmentSummaryDto
            {
                AssignmentId = r.Id,
                AssetId = r.AssetId,
                AssetTag = r.AssetTag,
                AssetName = r.AssetName,
                EmployeeName = r.EmployeeName,
                Department = r.Department,
                AssignedOn = r.AssignedOn
            })
            .ToList();

        var recentlyDamaged = combined
            .Where(r => r.IsDamagedRow)
            .Select(r => new RecentDamagedReturnDto
            {
                AssignmentId = r.Id,
                AssetId = r.AssetId,
                AssetTag = r.AssetTag,
                AssetName = r.AssetName,
                EmployeeName = r.EmployeeName,
                ReturnedOn = r.ReturnedOn!.Value,
                ConditionAtReturn = r.ConditionAtReturn!.Value,
                DamageNotes = r.DamageNotes
            })
            .ToList();

        return (recentlyAssigned, recentlyDamaged);
    }

    private sealed class LookupRow
    {
        public bool IsClient { get; init; }
        public int Id { get; init; }
        public string Name { get; init; } = string.Empty;
        public string Code { get; init; } = string.Empty;
    }

    private sealed class RecentAssignmentRow
    {
        public bool IsDamagedRow { get; init; }
        public int Id { get; init; }
        public int AssetId { get; init; }
        public string AssetTag { get; init; } = string.Empty;
        public string AssetName { get; init; } = string.Empty;
        public string EmployeeName { get; init; } = string.Empty;
        public string Department { get; init; } = string.Empty;
        public DateTime AssignedOn { get; init; }
        public DateTime? ReturnedOn { get; init; }
        public AssetCondition? ConditionAtReturn { get; init; }
        public string? DamageNotes { get; init; }
    }

    private async Task<List<AssetHistoryDto>> GetRecentActivityAsync(
        AssetScope scope,
        int? categoryId,
        CancellationToken cancellationToken)
    {
        var query = _dbContext.AssetHistories
            .AsNoTracking()
            .WhereInScope(scope);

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
