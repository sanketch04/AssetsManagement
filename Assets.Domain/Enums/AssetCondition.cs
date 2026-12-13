namespace Assets.Domain.Enums;

/// <summary>
/// Physical or functional condition of an asset.
/// </summary>
public enum AssetCondition
{
    New = 1,
    Good = 2,
    MinorDamage = 3,
    Damaged = 4,
    NotWorking = 5
}
