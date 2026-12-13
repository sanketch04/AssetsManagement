namespace Assets.Common.Helpers;

/// <summary>
/// Default <see cref="IClock"/> implementation returning <see cref="DateTime.UtcNow"/>.
/// </summary>
public sealed class SystemClock : IClock
{
    #region Properties

    /// <inheritdoc />
    public DateTime UtcNow => DateTime.UtcNow;

    #endregion
}
