namespace Assets.Domain.Dtos.Dashboard;

public sealed class DashboardCostDto
{
    #region Properties

    public decimal TotalCost { get; set; }

    public decimal AssignedCost { get; set; }

    public decimal AvailableCost { get; set; }

    public decimal UnderRepairCost { get; set; }

    public decimal RetiredCost { get; set; }

    public decimal DamagedAssetsCost { get; set; }

    #endregion
}
