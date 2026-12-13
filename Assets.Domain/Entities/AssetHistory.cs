using Assets.Domain.Enums;

namespace Assets.Domain.Entities;

/// <summary>
/// Immutable, append-only audit timeline event for an asset.
/// </summary>
public class AssetHistory
{
    #region Properties

    public int Id { get; set; }

    public int AssetId { get; set; }

    public Asset Asset { get; set; } = null!;

    public AssetHistoryEventType EventType { get; set; }

    public string Description { get; set; } = string.Empty;

    public int? EmployeeId { get; set; }

    public Employee? Employee { get; set; }

    public int? AssignmentId { get; set; }

    public AssetAssignment? Assignment { get; set; }

    public int PerformedByUserId { get; set; }

    public User PerformedByUser { get; set; } = null!;

    public DateTime EventOn { get; set; }

    #endregion
}
