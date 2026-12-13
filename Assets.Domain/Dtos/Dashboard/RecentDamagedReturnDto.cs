using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.Dashboard;

/// <summary>
/// Recent asset collection event where damage was reported.
/// </summary>
public sealed class RecentDamagedReturnDto
{
    #region Properties

    public int AssignmentId { get; set; }

    public int AssetId { get; set; }

    public string AssetTag { get; set; } = string.Empty;

    public string AssetName { get; set; } = string.Empty;

    public string EmployeeName { get; set; } = string.Empty;

    public DateTime ReturnedOn { get; set; }

    public AssetCondition ConditionAtReturn { get; set; }

    public string? DamageNotes { get; set; }

    #endregion
}
