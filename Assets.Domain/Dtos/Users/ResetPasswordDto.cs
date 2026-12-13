namespace Assets.Domain.Dtos.Users;

/// <summary>
/// Request payload for resetting a system user's password.
/// </summary>
public sealed class ResetPasswordDto
{
    #region Properties

    public string NewPassword { get; set; } = string.Empty;

    #endregion
}
