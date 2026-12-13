namespace Assets.Common.Exceptions;

public class BusinessRuleException : Exception
{
    #region Constructor

    public BusinessRuleException(string message) : base(message)
    {
    }

    #endregion
}
