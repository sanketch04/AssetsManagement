using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.History;

/// <summary>
/// Read representation of an immutable asset history timeline event.
/// </summary>
public sealed class AssetHistoryDto
{
    #region Properties

    public int Id { get; set; }

    public int AssetId { get; set; }

    public string AssetTag { get; set; } = string.Empty;

    public string AssetName { get; set; } = string.Empty;

    public AssetHistoryEventType EventType { get; set; }

    public string Description { get; set; } = string.Empty;

    public int? EmployeeId { get; set; }

    public string? EmployeeName { get; set; }

    public int? AssignmentId { get; set; }

    public int PerformedByUserId { get; set; }

    public string PerformedByName { get; set; } = string.Empty;

    public DateTime EventOn { get; set; }

    #endregion
}
