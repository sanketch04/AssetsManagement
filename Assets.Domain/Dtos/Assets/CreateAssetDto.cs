using Assets.Common.Constants;
using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.Assets;

/// <summary>
/// Request payload for registering a new asset.
/// </summary>
public sealed class CreateAssetDto
{
    #region Properties

    public string? SerialNumber { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Brand { get; set; } = string.Empty;

    public string Model { get; set; } = string.Empty;

    public int CategoryId { get; set; }

    public DateTime PurchaseDate { get; set; }

    public decimal Cost { get; set; }

    public DateTime? WarrantyExpiryDate { get; set; }

    public string Location { get; set; } = string.Empty;

    public AssetCondition CurrentCondition { get; set; } = AssetCondition.New;

    public string SpecsJson { get; set; } = JsonDefaults.EmptyObject;

    public string? Notes { get; set; }

    #endregion
}
