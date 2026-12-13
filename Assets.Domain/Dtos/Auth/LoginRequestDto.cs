namespace Assets.Domain.Dtos.Auth;

/// <summary>
/// Request payload for user authentication.
/// </summary>
public sealed class LoginRequestDto
{
    #region Properties

    public string Email { get; set; } = string.Empty;

    public string Password { get; set; } = string.Empty;

    #endregion
}
