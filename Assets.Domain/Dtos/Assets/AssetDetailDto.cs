using Assets.Common.Constants;
using Assets.Domain.Dtos.Assignments;
using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.Assets;

/// <summary>
/// Full detailed representation of an asset including dynamic specifications and current assignment.
/// </summary>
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

    public bool RequiresSerialNumber { get; set; }

    public DateTime PurchaseDate { get; set; }

    public decimal Cost { get; set; }

    public DateTime? WarrantyExpiryDate { get; set; }

    public string Location { get; set; } = string.Empty;

    public AssetStatus Status { get; set; }

    public AssetCondition CurrentCondition { get; set; }

    public string SpecsJson { get; set; } = JsonDefaults.EmptyObject;

    public IReadOnlyDictionary<string, object?> Specs { get; set; } = new Dictionary<string, object?>();

    public string? Notes { get; set; }

    public byte[] RowVersion { get; set; } = [];

    public AssetAssignmentDto? CurrentAssignment { get; set; }

    public DateTime CreatedOn { get; set; }

    public DateTime? ModifiedOn { get; set; }

    #endregion
}
