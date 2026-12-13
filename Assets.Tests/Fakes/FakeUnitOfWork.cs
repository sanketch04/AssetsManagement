using Assets.Domain.Interfaces.Repositories;

namespace Assets.Tests.Fakes;

/// <summary>
/// In-memory unit of work test double for unit testing service business rules.
/// </summary>
internal sealed class FakeUnitOfWork : IUnitOfWork
{
    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="FakeUnitOfWork"/>.
    /// </summary>
    public FakeUnitOfWork()
    {
        FakeUsers = new FakeUserRepository();
        FakeAssets = new FakeAssetRepository();
        FakeEmployees = new FakeEmployeeRepository();
        FakeAssignments = new FakeAssignmentRepository(FakeAssets, FakeEmployees, FakeUsers);
        FakeAssetHistory = new FakeAssetHistoryRepository();
    }

    #endregion

    #region Properties

    public FakeUserRepository FakeUsers { get; }

    public FakeAssetRepository FakeAssets { get; }

    public FakeEmployeeRepository FakeEmployees { get; }

    public FakeAssignmentRepository FakeAssignments { get; }

    public FakeAssetHistoryRepository FakeAssetHistory { get; }

    public IUserRepository Users => FakeUsers;

    public ICategoryRepository Categories => throw new NotSupportedException();

    public IEmployeeRepository Employees => FakeEmployees;

    public IAssetRepository Assets => FakeAssets;

    public IAssignmentRepository Assignments => FakeAssignments;

    public IAssetHistoryRepository AssetHistory => FakeAssetHistory;

    public IDashboardRepository Dashboard => throw new NotSupportedException();

    #endregion

    #region Public Methods

    public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default) => Task.FromResult(1);

    public async Task ExecuteInTransactionAsync(Func<CancellationToken, Task> operation, CancellationToken cancellationToken = default)
    {
        await operation(cancellationToken);
    }

    public void ClearTracker()
    {
    }

    #endregion
}
