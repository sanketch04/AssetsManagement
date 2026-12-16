using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.Employees;

public sealed class EmployeeAssetItemDto
{
    #region Properties

    public int AssignmentId { get; set; }

    public int AssetId { get; set; }

    public string AssetTag { get; set; } = string.Empty;

    public string AssetName { get; set; } = string.Empty;

    public string Brand { get; set; } = string.Empty;

    public string Model { get; set; } = string.Empty;

    public string CategoryName { get; set; } = string.Empty;

    public bool IsClientAsset { get; set; }

    public string? ClientName { get; set; }

    public string? SerialNumber { get; set; }

    public decimal Cost { get; set; }

    public DateTime AssignedOn { get; set; }

    public DateTime? ReturnedOn { get; set; }

    public AssetCondition ConditionAtIssue { get; set; }

    public AssetCondition? ConditionAtReturn { get; set; }

    public bool HasDamage { get; set; }

    public string? DamageNotes { get; set; }

    #endregion
}
