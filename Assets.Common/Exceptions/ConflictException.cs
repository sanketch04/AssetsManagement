namespace Assets.Common.Exceptions;

/// <summary>
/// Exception thrown when an operation conflicts with existing state or uniqueness constraints (HTTP 409).
/// </summary>
public class ConflictException : Exception
{
    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="ConflictException"/>.
    /// </summary>
    public ConflictException(string message) : base(message)
    {
    }

    #endregion
}
