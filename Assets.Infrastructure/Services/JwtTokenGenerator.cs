using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Assets.Common.Constants;
using Assets.Common.Helpers;
using Assets.Domain.Entities;
using Assets.Domain.Interfaces.Services;
using Assets.Infrastructure.Options;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace Assets.Infrastructure.Services;

/// <summary>
/// Generates signed JWT bearer tokens using configured HMAC-SHA256 settings.
/// </summary>
public sealed class JwtTokenGenerator : IJwtTokenGenerator
{
    #region Fields

    private readonly JwtOptions _jwtOptions;
    private readonly IClock _clock;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="JwtTokenGenerator"/>.
    /// </summary>
    public JwtTokenGenerator(IOptions<JwtOptions> jwtOptions, IClock clock)
    {
        _jwtOptions = jwtOptions.Value;
        _clock = clock;
    }

    #endregion

    #region Public Methods

    /// <inheritdoc />
    public (string Token, DateTime ExpiresAtUtc) GenerateToken(User user)
    {
        var now = _clock.UtcNow;
        var expiresAt = now.AddMinutes(_jwtOptions.ExpiryMinutes);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new(ClaimTypesCustom.UserId, user.Id.ToString()),
            new(ClaimTypesCustom.Email, user.Email),
            new(ClaimTypesCustom.FullName, user.FullName),
            new(ClaimTypesCustom.Role, user.Role.ToString())
        };

        var keyBytes = Encoding.UTF8.GetBytes(_jwtOptions.SecretKey);
        var credentials = new SigningCredentials(new SymmetricSecurityKey(keyBytes), SecurityAlgorithms.HmacSha256);

        var tokenDescriptor = new JwtSecurityToken(
            issuer: _jwtOptions.Issuer,
            audience: _jwtOptions.Audience,
            claims: claims,
            notBefore: now,
            expires: expiresAt,
            signingCredentials: credentials);

        var token = new JwtSecurityTokenHandler().WriteToken(tokenDescriptor);
        return (token, expiresAt);
    }

    #endregion
}
