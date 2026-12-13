namespace Assets.Common.Exceptions;

/// <summary>
/// Exception thrown when a domain business rule is violated (HTTP 400).
/// </summary>
public class BusinessRuleException : Exception
{
    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="BusinessRuleException"/>.
    /// </summary>
    public BusinessRuleException(string message) : base(message)
    {
    }

    #endregion
}
