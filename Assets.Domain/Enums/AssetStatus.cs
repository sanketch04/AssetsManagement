namespace Assets.Domain.Enums;

/// <summary>
/// Operational lifecycle status of an asset.
/// </summary>
public enum AssetStatus
{
    Available = 1,
    Assigned = 2,
    UnderRepair = 3,
    Retired = 4
}
