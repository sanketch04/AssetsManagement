using Assets.Domain.Interfaces.Repositories;
using Assets.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Assets.Infrastructure.Repositories;

public sealed class UnitOfWork : IUnitOfWork
{
    #region Fields

    private readonly AssetsDbContext _dbContext;

    #endregion

    #region Constructor

    public UnitOfWork(
        AssetsDbContext dbContext,
        IUserRepository users,
        ICategoryRepository categories,
        IEmployeeRepository employees,
        IClientRepository clients,
        IAssetRepository assets,
        IAssignmentRepository assignments,
        IAssetHistoryRepository assetHistory,
        IDashboardRepository dashboard)
    {
        _dbContext = dbContext;
        Users = users;
        Categories = categories;
        Employees = employees;
        Clients = clients;
        Assets = assets;
        Assignments = assignments;
        AssetHistory = assetHistory;
        Dashboard = dashboard;
    }

    #endregion

    #region Properties

    public IUserRepository Users { get; }

    public ICategoryRepository Categories { get; }

    public IEmployeeRepository Employees { get; }

    public IClientRepository Clients { get; }

    public IAssetRepository Assets { get; }

    public IAssignmentRepository Assignments { get; }

    public IAssetHistoryRepository AssetHistory { get; }

    public IDashboardRepository Dashboard { get; }

    #endregion

    #region Public Methods

    public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return _dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task ExecuteInTransactionAsync(
        Func<CancellationToken, Task> operation,
        CancellationToken cancellationToken = default)
    {
        var strategy = _dbContext.Database.CreateExecutionStrategy();
        await strategy.ExecuteAsync(async () =>
        {
            await using var transaction = await _dbContext.Database.BeginTransactionAsync(cancellationToken);
            try
            {
                await operation(cancellationToken);
                await transaction.CommitAsync(cancellationToken);
            }
            catch
            {
                await transaction.RollbackAsync(cancellationToken);
                throw;
            }
        });
    }

    public void ClearTracker()
    {
        _dbContext.ChangeTracker.Clear();
    }

    #endregion
}
