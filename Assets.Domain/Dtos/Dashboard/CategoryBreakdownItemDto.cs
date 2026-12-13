namespace Assets.Domain.Dtos.Dashboard;

/// <summary>
/// Asset status breakdown for a single category.
/// </summary>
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

    #endregion
}
