using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.Users;

/// <summary>
/// Read representation of a system administrator user.
/// </summary>
public sealed class UserDto
{
    #region Properties

    public int Id { get; set; }

    public string FullName { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public UserRole Role { get; set; }

    public bool IsActive { get; set; }

    public DateTime? LastLoginOn { get; set; }

    public DateTime CreatedOn { get; set; }

    #endregion
}
