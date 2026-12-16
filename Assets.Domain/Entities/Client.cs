namespace Assets.Domain.Entities;

public class Client : BaseEntity
{
    #region Properties

    public string Code { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public string ContactPersonName { get; set; } = string.Empty;

    public string ContactEmail { get; set; } = string.Empty;

    public string ContactPhone { get; set; } = string.Empty;

    public string? Address { get; set; }

    public string? Notes { get; set; }

    public bool IsActive { get; set; } = true;

    public ICollection<Asset> Assets { get; set; } = new List<Asset>();

    #endregion
}
