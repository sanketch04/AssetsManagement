namespace Assets.Domain.Dtos.Categories;

/// <summary>
/// Defines a single dynamic specification field within a category's field template.
/// </summary>
public sealed class CategoryFieldDefinitionDto
{
    #region Properties

    public string Key { get; set; } = string.Empty;

    public string Label { get; set; } = string.Empty;

    public string Type { get; set; } = string.Empty;

    public bool Required { get; set; }

    public IReadOnlyList<string>? Options { get; set; }

    #endregion
}
