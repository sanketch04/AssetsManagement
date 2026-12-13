namespace Assets.Common.Constants;

/// <summary>
/// Defines supported field types for dynamic category specification templates.
/// </summary>
public static class CategoryFieldTypes
{
    #region Fields

    /// <summary>
    /// Free-text specification field.
    /// </summary>
    public const string Text = "text";

    /// <summary>
    /// Numeric specification field.
    /// </summary>
    public const string Number = "number";

    /// <summary>
    /// Boolean yes/no specification field.
    /// </summary>
    public const string Boolean = "boolean";

    /// <summary>
    /// Enumerated option specification field.
    /// </summary>
    public const string Select = "select";

    /// <summary>
    /// Date specification field.
    /// </summary>
    public const string Date = "date";

    /// <summary>
    /// Read-only list of all valid field types.
    /// </summary>
    public static readonly IReadOnlySet<string> All = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
    {
        Text,
        Number,
        Boolean,
        Select,
        Date
    };

    #endregion
}
