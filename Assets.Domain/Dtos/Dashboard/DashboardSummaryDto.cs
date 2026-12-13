using Assets.Domain.Dtos.History;

namespace Assets.Domain.Dtos.Dashboard;

/// <summary>
/// Complete executive dashboard summary payload.
/// </summary>
public sealed class DashboardSummaryDto
{
    #region Properties

    public DashboardTotalsDto Totals { get; set; } = new();

    public IReadOnlyList<CategoryBreakdownItemDto> CategoryBreakdown { get; set; } = [];

    public IReadOnlyList<ChartSliceDto> AssetsByStatus { get; set; } = [];

    public IReadOnlyList<ChartSliceDto> AssetsByCategory { get; set; } = [];

    public decimal TotalActiveAssetsPurchaseValue { get; set; }

    public int WarrantyExpiringIn30DaysCount { get; set; }

    public IReadOnlyList<WarrantyExpiringAssetDto> WarrantyExpiringSoon { get; set; } = [];

    public int WarrantyExpiredCount { get; set; }

    public IReadOnlyList<DepartmentUsageDto> TopDepartments { get; set; } = [];

    public IReadOnlyList<RecentAssignmentSummaryDto> RecentlyAssigned { get; set; } = [];

    public IReadOnlyList<RecentDamagedReturnDto> RecentlyCollectedWithDamage { get; set; } = [];

    public IReadOnlyList<AssetHistoryDto> RecentActivity { get; set; } = [];

    #endregion
}
