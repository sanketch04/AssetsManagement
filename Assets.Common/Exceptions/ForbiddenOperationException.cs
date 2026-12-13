namespace Assets.Common.Exceptions;

public class ForbiddenOperationException : Exception
{
    #region Constructor

    public ForbiddenOperationException(string message) : base(message)
    {
    }

    #endregion
}
