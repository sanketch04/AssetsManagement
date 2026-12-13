using Assets.Domain.Enums;

namespace Assets.Domain.Entities;

public class AssetAssignment : BaseEntity
{
    #region Properties

    public int AssetId { get; set; }

    public Asset Asset { get; set; } = null!;

    public int EmployeeId { get; set; }

    public Employee Employee { get; set; } = null!;

    public int AssignedByUserId { get; set; }

    public User AssignedByUser { get; set; } = null!;

    public DateTime AssignedOn { get; set; }

    public AssetCondition ConditionAtIssue { get; set; }

    public string? IssueRemarks { get; set; }

    public DateTime? ReturnedOn { get; set; }

    public int? CollectedByUserId { get; set; }

    public User? CollectedByUser { get; set; }

    public AssetCondition? ConditionAtReturn { get; set; }

    public bool HasDamage { get; set; }

    public string? DamageNotes { get; set; }

    public string? ReturnRemarks { get; set; }

    public bool IsActive => ReturnedOn is null;

    #endregion
}
