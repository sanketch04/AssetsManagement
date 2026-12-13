namespace Assets.Common.Exceptions;

public class ConflictException : Exception
{
    #region Constructor

    public ConflictException(string message) : base(message)
    {
    }

    #endregion
}
