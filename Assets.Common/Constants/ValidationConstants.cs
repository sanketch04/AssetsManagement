namespace Assets.Common.Constants;

/// <summary>
/// Shared field length and value constraints used by request validators.
/// </summary>
public static class ValidationConstants
{
    #region Fields

    public const int MinimumPasswordLength = 8;
    public const int MaximumPasswordLength = 100;
    public const int MinimumNameLength = 2;
    public const int MinimumCodeLength = 2;
    public const decimal MinimumCost = 0m;
    public const int MaximumCost = 10_000_000;

    #endregion
}
