using Assets.Common.Responses;
using Assets.Domain.Dtos.Users;

namespace Assets.Domain.Interfaces.Services;

/// <summary>
/// Manages system administrator accounts (SuperAdmin-only access enforced in service).
/// </summary>
public interface IUserService
{
    #region Public Methods

    /// <summary>
    /// Returns a paginated list of system users.
    /// </summary>
    Task<PagedResult<UserDto>> GetPagedAsync(PagedRequest request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Retrieves a single system user by ID.
    /// </summary>
    Task<UserDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>
    /// Creates a new Admin user account.
    /// </summary>
    Task<UserDto> CreateAsync(CreateUserDto request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Updates an existing system user account.
    /// </summary>
    Task<UserDto> UpdateAsync(int id, UpdateUserDto request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Deactivates a system user account.
    /// </summary>
    Task DeactivateAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>
    /// Resets a system user's password.
    /// </summary>
    Task ResetPasswordAsync(int id, ResetPasswordDto request, CancellationToken cancellationToken = default);

    #endregion
}
