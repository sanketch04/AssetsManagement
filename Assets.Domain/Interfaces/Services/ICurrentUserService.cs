using Assets.Domain.Enums;

namespace Assets.Domain.Interfaces.Services;

/// <summary>
/// Provides identity information for the currently authenticated JWT user.
/// </summary>
public interface ICurrentUserService
{
    #region Properties

    /// <summary>
    /// Database identifier of the logged-in user, or null for anonymous/system operations.
    /// </summary>
    int? UserId { get; }

    /// <summary>
    /// Email address of the logged-in user.
    /// </summary>
    string? Email { get; }

    /// <summary>
    /// Full name of the logged-in user.
    /// </summary>
    string? FullName { get; }

    /// <summary>
    /// Role of the logged-in user, if authenticated.
    /// </summary>
    UserRole? Role { get; }

    /// <summary>
    /// Indicates whether a valid authenticated user context exists.
    /// </summary>
    bool IsAuthenticated { get; }

    /// <summary>
    /// Indicates whether the current user holds the SuperAdmin role.
    /// </summary>
    bool IsSuperAdmin { get; }

    #endregion
}
