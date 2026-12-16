namespace Assets.Domain.Dtos.Dashboard;

public sealed class CategoryBreakdownItemDto
{
    #region Properties

    public int CategoryId { get; set; }

    public string CategoryName { get; set; } = string.Empty;

    public string CategoryCode { get; set; } = string.Empty;

    public int Total { get; set; }

    public int Available { get; set; }

    public int InUse { get; set; }

    public int UnderRepair { get; set; }

    public int Retired { get; set; }

    public decimal TotalCost { get; set; }

    public decimal AssignedCost { get; set; }

    public decimal AvailableCost { get; set; }

    public decimal UnderRepairCost { get; set; }

    public decimal RetiredCost { get; set; }

    public decimal DamagedCost { get; set; }

    #endregion
}
