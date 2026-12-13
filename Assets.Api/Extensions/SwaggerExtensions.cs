using Assets.Common.Constants;
using Microsoft.OpenApi;

namespace Assets.Api.Extensions;

/// <summary>
/// Registers Swagger / OpenAPI generation with JWT Bearer authentication support.
/// </summary>
public static class SwaggerExtensions
{
    #region Fields

    private const string ApiTitle = "IT & Company Asset Management API";
    private const string ApiVersion = "v1";
    private const string BearerFormat = "JWT";
    private const string BearerSchemeName = "bearer";
    private const string SecurityDescription = "Enter your JWT Bearer token in the format: {token}";

    #endregion

    #region Public Methods

    /// <summary>
    /// Configures SwaggerGen with Bearer JWT authorization button support.
    /// </summary>
    public static IServiceCollection AddSwaggerDocumentation(this IServiceCollection services)
    {
        services.AddEndpointsApiExplorer();
        services.AddSwaggerGen(options =>
        {
            options.SwaggerDoc(ApiVersion, new OpenApiInfo
            {
                Title = ApiTitle,
                Version = ApiVersion
            });

            options.AddSecurityDefinition(ConfigSectionNames.BearerScheme, new OpenApiSecurityScheme
            {
                Name = "Authorization",
                Type = SecuritySchemeType.Http,
                Scheme = BearerSchemeName,
                BearerFormat = BearerFormat,
                In = ParameterLocation.Header,
                Description = SecurityDescription
            });

            options.AddSecurityRequirement(document => new OpenApiSecurityRequirement
            {
                [new OpenApiSecuritySchemeReference(ConfigSectionNames.BearerScheme, document)] = []
            });
        });

        return services;
    }

    #endregion
}
