using Assets.Domain.Dtos.Auth;

namespace Assets.Domain.Interfaces.Services;

/// <summary>
/// Handles user authentication and current-user profile retrieval.
/// </summary>
public interface IAuthService
{
    #region Public Methods

    /// <summary>
    /// Authenticates a user by email and password and issues a JWT token.
    /// </summary>
    Task<AuthResponseDto> LoginAsync(LoginRequestDto request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Retrieves the profile of the currently authenticated user.
    /// </summary>
    Task<CurrentUserDto> GetCurrentUserAsync(CancellationToken cancellationToken = default);

    #endregion
}
