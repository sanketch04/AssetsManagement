namespace Assets.Domain.Dtos.Dashboard;

/// <summary>
/// Asset whose warranty is expiring soon.
/// </summary>
public sealed class WarrantyExpiringAssetDto
{
    #region Properties

    public int AssetId { get; set; }

    public string AssetTag { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public string CategoryName { get; set; } = string.Empty;

    public DateTime WarrantyExpiryDate { get; set; }

    public int DaysRemaining { get; set; }

    #endregion
}
