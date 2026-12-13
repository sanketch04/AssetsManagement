using System.Text.Json;
using Assets.Common.Constants;
using Assets.Common.Exceptions;
using Assets.Common.Responses;
using FluentValidation;

namespace Assets.Api.Middleware;

/// <summary>
/// Translates domain, validation, authorization, and unexpected exceptions into consistent JSON <see cref="ApiResponse{T}"/> payloads.
/// </summary>
public sealed class GlobalExceptionMiddleware
{
    #region Fields

    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionMiddleware> _logger;

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="GlobalExceptionMiddleware"/>.
    /// </summary>
    public GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    #endregion

    #region Public Methods

    /// <summary>
    /// Processes an HTTP request and catches unhandled exceptions.
    /// </summary>
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    #endregion

    #region Private Methods

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var traceId = context.TraceIdentifier;
        var (statusCode, response) = exception switch
        {
            NotFoundException notFound => (
                StatusCodes.Status404NotFound,
                ApiResponse<object?>.Fail(notFound.Message, traceId: traceId)),

            BusinessRuleException ruleViolation => (
                StatusCodes.Status400BadRequest,
                ApiResponse<object?>.Fail(ruleViolation.Message, traceId: traceId)),

            ConflictException conflict => (
                StatusCodes.Status409Conflict,
                ApiResponse<object?>.Fail(conflict.Message, traceId: traceId)),

            ForbiddenOperationException forbidden => (
                StatusCodes.Status403Forbidden,
                ApiResponse<object?>.Fail(forbidden.Message, traceId: traceId)),

            UnauthorizedAccessException unauthorized => (
                StatusCodes.Status401Unauthorized,
                ApiResponse<object?>.Fail(unauthorized.Message, traceId: traceId)),

            ValidationException validation => (
                StatusCodes.Status400BadRequest,
                ApiResponse<object?>.Fail(
                    AppMessages.ValidationFailed,
                    GroupValidationErrors(validation),
                    traceId)),

            _ => (
                StatusCodes.Status500InternalServerError,
                ApiResponse<object?>.Fail(AppMessages.UnexpectedError, traceId: traceId))
        };

        if (statusCode >= StatusCodes.Status500InternalServerError)
        {
            _logger.LogError(exception, "Unhandled server exception. TraceId: {TraceId}", traceId);
        }
        else
        {
            _logger.LogWarning(
                "Request failed with {StatusCode}: {Message}. TraceId: {TraceId}",
                statusCode,
                exception.Message,
                traceId);
        }

        context.Response.StatusCode = statusCode;
        context.Response.ContentType = AppMessages.JsonContentType;
        await context.Response.WriteAsync(JsonSerializer.Serialize(response, JsonOptions));
    }

    private static IDictionary<string, string[]> GroupValidationErrors(ValidationException exception)
    {
        return exception.Errors
            .GroupBy(e => e.PropertyName)
            .ToDictionary(
                g => g.Key,
                g => g.Select(e => e.ErrorMessage).Distinct().ToArray());
    }

    #endregion
}
