using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.Assignments;

/// <summary>
/// Request payload for issuing an available asset to an active employee.
/// </summary>
public sealed class AssignAssetDto
{
    #region Properties

    public int AssetId { get; set; }

    public int EmployeeId { get; set; }

    public DateTime? AssignedOn { get; set; }

    public AssetCondition ConditionAtIssue { get; set; } = AssetCondition.Good;

    public string? Remarks { get; set; }

    #endregion
}
