namespace Assets.Domain.Entities;

public class Category : BaseEntity
{
    #region Properties

    public string Name { get; set; } = string.Empty;

    public string Code { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool RequiresSerialNumber { get; set; }

    public string FieldTemplateJson { get; set; } = "[]";

    public bool IsActive { get; set; } = true;

    public ICollection<Asset> Assets { get; set; } = new List<Asset>();

    #endregion
}
