namespace Assets.Domain.Dtos.Clients;

public sealed class CreateClientDto
{
    #region Properties

    public string Name { get; set; } = string.Empty;

    public string ContactPersonName { get; set; } = string.Empty;

    public string ContactEmail { get; set; } = string.Empty;

    public string ContactPhone { get; set; } = string.Empty;

    public string? Address { get; set; }

    public string? Notes { get; set; }

    #endregion
}
