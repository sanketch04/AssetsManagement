namespace Assets.Domain.Enums;

/// <summary>
/// Event categories recorded in the append-only asset audit timeline.
/// </summary>
public enum AssetHistoryEventType
{
    Created = 1,
    Updated = 2,
    Assigned = 3,
    Collected = 4,
    DamageReported = 5,
    SentToRepair = 6,
    Repaired = 7,
    Retired = 8,
    StatusChanged = 9
}
