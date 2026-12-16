namespace Assets.Domain.Dtos.Clients;

/// <summary>
/// List representation of a client company with asset summary counts.
/// </summary>
public sealed class ClientListDto
{
    #region Properties

    public int Id { get; set; }

    public string Code { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public string ContactPersonName { get; set; } = string.Empty;

    public string ContactEmail { get; set; } = string.Empty;

    public string ContactPhone { get; set; } = string.Empty;

    public string? Address { get; set; }

    public bool IsActive { get; set; }

    public int TotalAssetsCount { get; set; }

    public int AssignedAssetsCount { get; set; }

    public DateTime CreatedOn { get; set; }

    #endregion
}
