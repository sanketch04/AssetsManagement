namespace Assets.Common.Exceptions;

/// <summary>
/// Exception thrown when the current user is not permitted to perform a specific operation (HTTP 403).
/// </summary>
public class ForbiddenOperationException : Exception
{
    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="ForbiddenOperationException"/>.
    /// </summary>
    public ForbiddenOperationException(string message) : base(message)
    {
    }

    #endregion
}
