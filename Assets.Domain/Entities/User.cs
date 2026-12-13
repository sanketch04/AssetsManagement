using Assets.Domain.Enums;

namespace Assets.Domain.Entities;

/// <summary>
/// Represents an authenticated system administrator account.
/// </summary>
public class User : BaseEntity
{
    #region Properties

    public string FullName { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string PasswordHash { get; set; } = string.Empty;

    public UserRole Role { get; set; }

    public bool IsActive { get; set; } = true;

    public DateTime? LastLoginOn { get; set; }

    #endregion
}
