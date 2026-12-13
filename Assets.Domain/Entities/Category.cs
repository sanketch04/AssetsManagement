using Assets.Common.Constants;

namespace Assets.Domain.Entities;

/// <summary>
/// Represents an asset classification with tag prefix and dynamic specification schema.
/// </summary>
public class Category : BaseEntity
{
    #region Properties

    public string Name { get; set; } = string.Empty;

    public string Code { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool RequiresSerialNumber { get; set; }

    public string FieldTemplateJson { get; set; } = JsonDefaults.EmptyArray;

    public bool IsActive { get; set; } = true;

    public ICollection<Asset> Assets { get; set; } = new List<Asset>();

    #endregion
}
