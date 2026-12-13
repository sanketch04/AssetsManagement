using Assets.Common.Constants;
using Assets.Domain.Enums;

namespace Assets.Domain.Entities;

/// <summary>
/// Represents an individual company or IT asset tracked through its lifecycle.
/// </summary>
public class Asset : BaseEntity
{
    #region Properties

    public string AssetTag { get; set; } = string.Empty;

    public string? SerialNumber { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Brand { get; set; } = string.Empty;

    public string Model { get; set; } = string.Empty;

    public int CategoryId { get; set; }

    public Category Category { get; set; } = null!;

    public DateTime PurchaseDate { get; set; }

    public decimal Cost { get; set; }

    public DateTime? WarrantyExpiryDate { get; set; }

    public string Location { get; set; } = string.Empty;

    public AssetStatus Status { get; set; } = AssetStatus.Available;

    public AssetCondition CurrentCondition { get; set; } = AssetCondition.New;

    public string SpecsJson { get; set; } = JsonDefaults.EmptyObject;

    public string? Notes { get; set; }

    public byte[] RowVersion { get; set; } = [];

    public ICollection<AssetAssignment> Assignments { get; set; } = new List<AssetAssignment>();

    public ICollection<AssetHistory> HistoryEntries { get; set; } = new List<AssetHistory>();

    #endregion
}
