namespace Assets.Common.Exceptions;

/// <summary>
/// Exception thrown when a requested domain resource cannot be found (HTTP 404).
/// </summary>
public class NotFoundException : Exception
{
    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="NotFoundException"/>.
    /// </summary>
    public NotFoundException(string message) : base(message)
    {
    }

    #endregion
}
