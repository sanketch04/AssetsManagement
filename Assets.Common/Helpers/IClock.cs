namespace Assets.Common.Helpers;

public interface IClock
{
    #region Properties

    /// <summary>Gets the current UTC date and time.</summary>
    DateTime UtcNow { get; }

    #endregion
}
