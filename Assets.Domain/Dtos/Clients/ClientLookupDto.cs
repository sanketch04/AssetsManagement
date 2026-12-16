namespace Assets.Domain.Dtos.Clients;

/// <summary>
/// Lightweight client item for dropdowns and selectors.
/// </summary>
public sealed class ClientLookupDto
{
    #region Properties

    public int Id { get; set; }

    public string Code { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public string ContactPersonName { get; set; } = string.Empty;

    public string ContactEmail { get; set; } = string.Empty;

    #endregion
}
