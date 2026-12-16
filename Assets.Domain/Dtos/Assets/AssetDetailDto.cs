using Assets.Domain.Dtos.Assignments;
using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.Assets;

public sealed class AssetDetailDto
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

    public int? ClientId { get; set; }

    public string? ClientName { get; set; }

    public string? ClientCode { get; set; }

    public bool IsClientAsset { get; set; }

    public bool RequiresSerialNumber { get; set; }

    public DateTime PurchaseDate { get; set; }

    public decimal Cost { get; set; }

    public DateTime? WarrantyExpiryDate { get; set; }

    public string Location { get; set; } = string.Empty;

    public AssetStatus Status { get; set; }

    public AssetCondition CurrentCondition { get; set; }

    public string SpecsJson { get; set; } = "{}";

    public IReadOnlyDictionary<string, object?> Specs { get; set; } = new Dictionary<string, object?>();

    public string? Notes { get; set; }

    public string? ImagePath { get; set; }

    public byte[] RowVersion { get; set; } = [];

    public int? CurrentHolderEmployeeId { get; set; }

    public string? CurrentHolderName { get; set; }

    public string? CurrentHolderEmployeeCode { get; set; }

    public DateTime? CurrentHolderAssignedOn { get; set; }

    public AssetAssignmentDto? CurrentAssignment { get; set; }

    public DateTime CreatedOn { get; set; }

    public DateTime? ModifiedOn { get; set; }

    #endregion
}
