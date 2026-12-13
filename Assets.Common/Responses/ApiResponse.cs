namespace Assets.Common.Responses;

/// <summary>
/// Standard envelope returned by all API endpoints.
/// </summary>
/// <typeparam name="T">Payload type.</typeparam>
public sealed class ApiResponse<T>
{
    #region Properties

    /// <summary>
    /// Indicates whether the request completed successfully.
    /// </summary>
    public bool Success { get; set; }

    /// <summary>
    /// Human-readable status or error message.
    /// </summary>
    public string Message { get; set; } = string.Empty;

    /// <summary>
    /// Response payload when available.
    /// </summary>
    public T? Data { get; set; }

    /// <summary>
    /// Optional validation or domain error details keyed by field or error code.
    /// </summary>
    public IDictionary<string, string[]>? Errors { get; set; }

    /// <summary>
    /// Optional request correlation identifier for diagnostics.
    /// </summary>
    public string? TraceId { get; set; }

    #endregion

    #region Public Methods

    /// <summary>
    /// Creates a successful response containing data.
    /// </summary>
    public static ApiResponse<T> Ok(T data, string message = "")
    {
        return new ApiResponse<T>
        {
            Success = true,
            Message = message,
            Data = data
        };
    }

    /// <summary>
    /// Creates a failed response with an error message and optional field errors.
    /// </summary>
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
