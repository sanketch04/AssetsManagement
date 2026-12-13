using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.Assets;

/// <summary>
/// Summary projection of an asset for list views.
/// </summary>
public sealed class AssetListDto
{
    #region Properties

    public int Id { get; set; }

    public string AssetTag { get; set; } = string.Empty;

    public string? SerialNumber { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Brand { get; set; } = string.Empty;

    public string Model { get; set; } = string.Empty;

    public int CategoryId { get; set; }

    public string CategoryName { get; set; } = string.Empty;

    public string CategoryCode { get; set; } = string.Empty;

    public DateTime PurchaseDate { get; set; }

    public decimal Cost { get; set; }

    public DateTime? WarrantyExpiryDate { get; set; }

    public string Location { get; set; } = string.Empty;

    public AssetStatus Status { get; set; }

    public AssetCondition CurrentCondition { get; set; }

    public int? AssignedToEmployeeId { get; set; }

    public string? AssignedToEmployeeName { get; set; }

    #endregion
}
