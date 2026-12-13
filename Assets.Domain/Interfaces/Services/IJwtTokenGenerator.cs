using Assets.Domain.Entities;

namespace Assets.Domain.Interfaces.Services;

/// <summary>
/// Generates signed JWT bearer tokens for authenticated users.
/// </summary>
public interface IJwtTokenGenerator
{
    #region Public Methods

    /// <summary>
    /// Creates a signed JWT token and returns both the token string and UTC expiration timestamp.
    /// </summary>
    (string Token, DateTime ExpiresAtUtc) GenerateToken(User user);

    #endregion
}
