using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.Assignments;

/// <summary>
/// Read representation of an asset issue/return assignment cycle.
/// </summary>
public sealed class AssetAssignmentDto
{
    #region Properties

    public int Id { get; set; }

    public int AssetId { get; set; }

    public string AssetTag { get; set; } = string.Empty;

    public string AssetName { get; set; } = string.Empty;

    public string CategoryName { get; set; } = string.Empty;

    public bool IsClientAsset { get; set; }

    public string? ClientName { get; set; }

    public int EmployeeId { get; set; }

    public string EmployeeCode { get; set; } = string.Empty;

    public string EmployeeName { get; set; } = string.Empty;

    public string EmployeeDepartment { get; set; } = string.Empty;

    public int AssignedByUserId { get; set; }

    public string AssignedByName { get; set; } = string.Empty;

    public DateTime AssignedOn { get; set; }

    public AssetCondition ConditionAtIssue { get; set; }

    public string? IssueRemarks { get; set; }

    public DateTime? ReturnedOn { get; set; }

    public int? CollectedByUserId { get; set; }

    public string? CollectedByName { get; set; }

    public AssetCondition? ConditionAtReturn { get; set; }

    public bool HasDamage { get; set; }

    public string? DamageNotes { get; set; }

    public string? ReturnRemarks { get; set; }

    public bool IsActive { get; set; }

    #endregion
}
