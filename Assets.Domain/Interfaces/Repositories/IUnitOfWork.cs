namespace Assets.Domain.Interfaces.Repositories;

/// <summary>
/// Coordinates atomic persistence and database transactions across repositories.
/// </summary>
public interface IUnitOfWork
{
    #region Properties

    IUserRepository Users { get; }

    ICategoryRepository Categories { get; }

    IEmployeeRepository Employees { get; }

    IClientRepository Clients { get; }

    IAssetRepository Assets { get; }

    IAssignmentRepository Assignments { get; }

    IAssetHistoryRepository AssetHistory { get; }

    IDashboardRepository Dashboard { get; }

    #endregion

    #region Public Methods

    /// <summary>
    /// Persists all pending changes to the database within a single transaction.
    /// </summary>
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);

    /// <summary>
    /// Executes an operation inside an explicit database transaction, committing on success and rolling back on error.
    /// </summary>
    Task ExecuteInTransactionAsync(Func<CancellationToken, Task> operation, CancellationToken cancellationToken = default);

    /// <summary>
    /// Clears tracked entities from the unit of work change tracker (used before retrying after a conflict).
    /// </summary>
    void ClearTracker();

    #endregion
}
