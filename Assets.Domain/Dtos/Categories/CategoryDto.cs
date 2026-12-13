namespace Assets.Domain.Dtos.Categories;

public sealed class CategoryDto
{
    #region Properties

    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Code { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool RequiresSerialNumber { get; set; }

    public string FieldTemplateJson { get; set; } = "[]";

    public IReadOnlyList<CategoryFieldDefinitionDto> Fields { get; set; } = [];

    public bool IsActive { get; set; }

    public DateTime CreatedOn { get; set; }

    #endregion
}
