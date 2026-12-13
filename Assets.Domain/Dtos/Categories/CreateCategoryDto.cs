namespace Assets.Domain.Dtos.Categories;

public sealed class CreateCategoryDto
{
    #region Properties

    public string Name { get; set; } = string.Empty;

    public string Code { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool RequiresSerialNumber { get; set; }

    public string FieldTemplateJson { get; set; } = "[]";

    #endregion
}
