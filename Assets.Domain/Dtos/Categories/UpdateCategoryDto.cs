using Assets.Common.Constants;

namespace Assets.Domain.Dtos.Categories;

/// <summary>
/// Request payload for updating an existing asset category.
/// </summary>
public sealed class UpdateCategoryDto
{
    #region Properties

    public string Name { get; set; } = string.Empty;

    public string Code { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool RequiresSerialNumber { get; set; }

    public string FieldTemplateJson { get; set; } = JsonDefaults.EmptyArray;

    public bool IsActive { get; set; }

    #endregion
}
