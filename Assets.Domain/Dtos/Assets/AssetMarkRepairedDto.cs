using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.Assets;

/// <summary>
/// Request payload for marking an asset under repair as repaired.
/// </summary>
public sealed class AssetMarkRepairedDto
{
    #region Properties

    public AssetCondition Condition { get; set; } = AssetCondition.Good;

    public string? Notes { get; set; }

    #endregion
}
