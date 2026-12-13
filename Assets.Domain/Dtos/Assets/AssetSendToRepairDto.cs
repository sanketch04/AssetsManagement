namespace Assets.Domain.Dtos.Assets;

/// <summary>
/// Request payload for sending an available asset to repair.
/// </summary>
public sealed class AssetSendToRepairDto
{
    #region Properties

    public string Reason { get; set; } = string.Empty;

    #endregion
}
