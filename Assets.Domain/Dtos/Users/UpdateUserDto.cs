using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.Users;

/// <summary>
/// Request payload for updating an existing system user.
/// </summary>
public sealed class UpdateUserDto
{
    #region Properties

    public string FullName { get; set; } = string.Empty;

    public UserRole Role { get; set; }

    public bool IsActive { get; set; }

    #endregion
}
