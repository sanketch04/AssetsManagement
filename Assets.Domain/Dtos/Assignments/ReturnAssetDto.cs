using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.Assignments;

/// <summary>
/// Request payload for collecting a returned asset from an employee.
/// </summary>
public sealed class ReturnAssetDto
{
    #region Properties

    public DateTime? ReturnedOn { get; set; }

    public AssetCondition ConditionAtReturn { get; set; } = AssetCondition.Good;

    public bool HasDamage { get; set; }

    public string? DamageNotes { get; set; }

    public string? Remarks { get; set; }

    #endregion
}
