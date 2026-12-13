namespace Assets.Common.Responses;

public sealed class ApiResponse<T>
{
    #region Properties

    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public T? Data { get; set; }

    public IDictionary<string, string[]>? Errors { get; set; }

    public string? TraceId { get; set; }

    #endregion

    #region Public Methods

    public static ApiResponse<T> Ok(T data, string message = "")
    {
        return new ApiResponse<T>
        {
            Success = true,
            Message = message,
            Data = data
        };
    }

    public static ApiResponse<T> Fail(
        string message,
        IDictionary<string, string[]>? errors = null,
        string? traceId = null)
    {
        return new ApiResponse<T>
        {
            Success = false,
            Message = message,
            Errors = errors,
            TraceId = traceId
        };
    }

    #endregion
}
