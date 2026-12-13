using Assets.Common.Constants;

namespace Assets.Domain.Dtos.Categories;

/// <summary>
/// Request payload for creating a new asset category.
/// </summary>
public sealed class CreateCategoryDto
{
    #region Properties

    public string Name { get; set; } = string.Empty;

    public string Code { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool RequiresSerialNumber { get; set; }

    public string FieldTemplateJson { get; set; } = JsonDefaults.EmptyArray;

    #endregion
}
