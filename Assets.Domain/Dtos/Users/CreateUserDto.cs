using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.Users;

/// <summary>
/// Request payload for creating a new system user.
/// </summary>
public sealed class CreateUserDto
{
    #region Properties

    public string FullName { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string Password { get; set; } = string.Empty;

    public UserRole Role { get; set; } = UserRole.Admin;

    #endregion
}
