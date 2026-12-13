namespace Assets.Domain.Dtos.Dashboard;

/// <summary>
/// Aggregate counts for assets and employees displayed on the dashboard.
/// </summary>
public sealed class DashboardTotalsDto
{
    #region Properties

    public int TotalAssets { get; set; }

    public int AvailableAssets { get; set; }

    public int AssignedAssets { get; set; }

    public int UnderRepairAssets { get; set; }

    public int RetiredAssets { get; set; }

    public int DamagedAssets { get; set; }

    public int TotalEmployees { get; set; }

    public int EmployeesHoldingAssets { get; set; }

    #endregion
}
