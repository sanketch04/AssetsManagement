using Assets.Common.Constants;

namespace Assets.Api.Extensions;

/// <summary>
/// Registers configurable CORS policies for the frontend client.
/// </summary>
public static class CorsExtensions
{
    #region Fields

    private const string AllowedOriginsKey = "AllowedOrigins";
    private const string DefaultDevOrigin = "http://localhost:4200";

    #endregion

    #region Public Methods

    /// <summary>
    /// Adds the configured frontend CORS policy using the <c>Cors:AllowedOrigins</c> array.
    /// </summary>
    public static IServiceCollection AddFrontendCors(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var origins = configuration
            .GetSection($"{ConfigSectionNames.CorsSection}:{AllowedOriginsKey}")
            .Get<string[]>();

        if (origins is null || origins.Length == 0)
        {
            origins = [DefaultDevOrigin];
        }

        services.AddCors(options =>
        {
            options.AddPolicy(ConfigSectionNames.FrontendCorsPolicy, policy =>
            {
                policy
                    .WithOrigins(origins)
                    .AllowAnyHeader()
                    .AllowAnyMethod();
            });
        });

        return services;
    }

    #endregion
}
