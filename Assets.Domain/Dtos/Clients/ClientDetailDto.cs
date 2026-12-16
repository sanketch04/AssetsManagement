namespace Assets.Domain.Dtos.Clients;

/// <summary>
/// Detailed representation of a client company including asset status counts.
/// </summary>
public sealed class ClientDetailDto
{
    #region Properties

    public int Id { get; set; }

    public string Code { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public string ContactPersonName { get; set; } = string.Empty;

    public string ContactEmail { get; set; } = string.Empty;

    public string ContactPhone { get; set; } = string.Empty;

    public string? Address { get; set; }

    public string? Notes { get; set; }

    public bool IsActive { get; set; }

    public int TotalAssetsCount { get; set; }

    public int AssignedAssetsCount { get; set; }

    public int AvailableAssetsCount { get; set; }

    public int UnderRepairAssetsCount { get; set; }

    public DateTime CreatedOn { get; set; }

    public DateTime? ModifiedOn { get; set; }

    #endregion
}
