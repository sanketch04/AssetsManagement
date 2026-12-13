using Assets.Common.Responses;
using Assets.Domain.Entities;

namespace Assets.Domain.Interfaces.Repositories;

/// <summary>
/// Data-access contract for system administrator user accounts.
/// </summary>
public interface IUserRepository : IGenericRepository<User>
{
    #region Public Methods

    /// <summary>
    /// Finds a user by email address (case-insensitive) without tracking.
    /// </summary>
    Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken = default);

    /// <summary>
    /// Finds a user by email address with tracking enabled (e.g. for updating last login timestamp).
    /// </summary>
    Task<User?> GetByEmailForUpdateAsync(string email, CancellationToken cancellationToken = default);

    /// <summary>
    /// Returns a paginated, searchable list of system users.
    /// </summary>
    Task<PagedResult<User>> GetPagedAsync(PagedRequest request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Counts active SuperAdmin accounts (used to prevent deactivating or demoting the last active SuperAdmin).
    /// </summary>
    Task<int> CountActiveSuperAdminsAsync(CancellationToken cancellationToken = default);

    #endregion
}
