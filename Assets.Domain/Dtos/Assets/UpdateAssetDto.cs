using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.Assets;

public sealed class UpdateAssetDto
{
    #region Properties

    public string? SerialNumber { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Brand { get; set; } = string.Empty;

    public string Model { get; set; } = string.Empty;

    public int CategoryId { get; set; }

    public int? ClientId { get; set; }

    public DateTime PurchaseDate { get; set; }

    public decimal Cost { get; set; }

    public DateTime? WarrantyExpiryDate { get; set; }

    public string Location { get; set; } = string.Empty;

    public AssetCondition CurrentCondition { get; set; }

    public string SpecsJson { get; set; } = "{}";

    public string? Notes { get; set; }

    public byte[] RowVersion { get; set; } = [];

    #endregion
}
