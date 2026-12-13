namespace Assets.Common.Helpers;

/// <summary>
/// Provides an abstraction over system time for testability and consistent UTC timestamps.
/// </summary>
public interface IClock
{
    #region Properties

    /// <summary>
    /// Gets the current UTC date and time.
    /// </summary>
    DateTime UtcNow { get; }

    #endregion
}
