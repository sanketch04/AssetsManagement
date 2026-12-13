namespace Assets.Common.Constants;

/// <summary>
/// Defines formatting constants used when generating system asset tags.
/// </summary>
public static class AssetTagPrefixes
{
    #region Fields

    /// <summary>
    /// Global prefix applied to all generated asset tags.
    /// </summary>
    public const string GlobalPrefix = "AST";

    /// <summary>
    /// Separator character placed between tag segments.
    /// </summary>
    public const string Separator = "-";

    /// <summary>
    /// Numeric format string for the zero-padded sequence suffix.
    /// </summary>
    public const string SequenceFormat = "D5";

    #endregion
}
