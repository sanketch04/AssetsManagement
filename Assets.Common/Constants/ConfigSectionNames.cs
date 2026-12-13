namespace Assets.Common.Constants;

/// <summary>
/// Defines configuration section names, policy names, and route constants.
/// </summary>
public static class ConfigSectionNames
{
    #region Fields

    /// <summary>
    /// Connection string key in application configuration.
    /// </summary>
    public const string DefaultConnection = "DefaultConnection";

    /// <summary>
    /// JWT configuration section name.
    /// </summary>
    public const string JwtSection = "Jwt";

    /// <summary>
    /// CORS configuration section name.
    /// </summary>
    public const string CorsSection = "Cors";

    /// <summary>
    /// Seed data configuration section name.
    /// </summary>
    public const string SeedSection = "Seed";

    /// <summary>
    /// Named CORS policy applied for the frontend application.
    /// </summary>
    public const string FrontendCorsPolicy = "FrontendCorsPolicy";

    /// <summary>
    /// Security scheme identifier used in Swagger / OpenAPI configuration.
    /// </summary>
    public const string BearerScheme = "Bearer";

    /// <summary>
    /// Health check endpoint route.
    /// </summary>
    public const string HealthEndpoint = "/health";

    /// <summary>
    /// Environment name for local development checks.
    /// </summary>
    public const string DevelopmentEnvironment = "Development";

    #endregion
}
