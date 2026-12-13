using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.Auth;

/// <summary>
/// Authenticated user profile information.
/// </summary>
public sealed class CurrentUserDto
{
    #region Properties

    public int Id { get; set; }

    public string FullName { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public UserRole Role { get; set; }

    public bool IsActive { get; set; }

    public DateTime? LastLoginOn { get; set; }

    #endregion
}
