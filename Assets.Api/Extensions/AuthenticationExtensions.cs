using System.Text;
using System.Text.Json;
using Assets.Common.Constants;
using Assets.Common.Responses;
using Assets.Infrastructure.Options;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;

namespace Assets.Api.Extensions;

/// <summary>
/// Registers JWT bearer authentication and role-based authorization policies.
/// </summary>
public static class AuthenticationExtensions
{
    #region Public Methods

    /// <summary>
    /// Configures JWT bearer authentication using settings from the <c>Jwt</c> section.
    /// </summary>
    public static IServiceCollection AddJwtAuthentication(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var jwtSection = configuration.GetSection(JwtOptions.SectionName);
        var issuer = jwtSection[nameof(JwtOptions.Issuer)] ?? string.Empty;
        var audience = jwtSection[nameof(JwtOptions.Audience)] ?? string.Empty;
        var secretKey = jwtSection[nameof(JwtOptions.SecretKey)]
            ?? throw new InvalidOperationException(AppMessages.JwtSecretKeyMissing);

        services
            .AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
            })
            .AddJwtBearer(options =>
            {
                options.MapInboundClaims = false;
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,
                    ValidIssuer = issuer,
                    ValidAudience = audience,
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey)),
                    RoleClaimType = ClaimTypesCustom.Role,
                    NameClaimType = ClaimTypesCustom.Email,
                    ClockSkew = TimeSpan.FromMinutes(1)
                };

                options.Events = new JwtBearerEvents
                {
                    OnChallenge = async context =>
                    {
                        context.HandleResponse();
                        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                        context.Response.ContentType = AppMessages.JsonContentType;
                        var payload = ApiResponse<object?>.Fail(
                            AppMessages.UnauthorizedError,
                            traceId: context.HttpContext.TraceIdentifier);
                        await context.Response.WriteAsync(JsonSerializer.Serialize(payload));
                    },
                    OnForbidden = async context =>
                    {
                        context.Response.StatusCode = StatusCodes.Status403Forbidden;
                        context.Response.ContentType = AppMessages.JsonContentType;
                        var payload = ApiResponse<object?>.Fail(
                            AppMessages.ForbiddenError,
                            traceId: context.HttpContext.TraceIdentifier);
                        await context.Response.WriteAsync(JsonSerializer.Serialize(payload));
                    }
                };
            });

        services.AddAuthorization();

        return services;
    }

    #endregion
}
