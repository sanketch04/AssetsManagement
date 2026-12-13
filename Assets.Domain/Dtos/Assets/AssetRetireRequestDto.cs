namespace Assets.Domain.Dtos.Assets;

/// <summary>
/// Request payload for retiring an asset.
/// </summary>
public sealed class AssetRetireRequestDto
{
    #region Properties

    public string Reason { get; set; } = string.Empty;

    #endregion
}
