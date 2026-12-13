namespace Assets.Domain.Dtos.Auth;

/// <summary>
/// Authentication result containing the signed JWT token and user details.
/// </summary>
public sealed class AuthResponseDto
{
    #region Properties

    public string Token { get; set; } = string.Empty;

    public DateTime ExpiresAtUtc { get; set; }

    public CurrentUserDto User { get; set; } = new();

    #endregion
}
