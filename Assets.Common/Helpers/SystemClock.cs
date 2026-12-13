namespace Assets.Common.Helpers;

public sealed class SystemClock : IClock
{
    #region Properties

    public DateTime UtcNow => DateTime.UtcNow;

    #endregion
}
