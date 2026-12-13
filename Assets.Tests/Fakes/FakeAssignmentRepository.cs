using System.Linq.Expressions;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Assignments;
using Assets.Domain.Entities;
using Assets.Domain.Interfaces.Repositories;

namespace Assets.Tests.Fakes;

/// <summary>
/// Minimal in-memory assignment repository test double.
/// </summary>
internal sealed class FakeAssignmentRepository : IAssignmentRepository
{
    #region Fields

    private readonly FakeAssetRepository _assets;
    private readonly FakeEmployeeRepository _employees;
    private readonly FakeUserRepository _users;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="FakeAssignmentRepository"/>.
    /// </summary>
    public FakeAssignmentRepository(
        FakeAssetRepository assets,
        FakeEmployeeRepository employees,
        FakeUserRepository users)
    {
        _assets = assets;
        _employees = employees;
        _users = users;
    }

    #endregion

    #region Properties

    public List<AssetAssignment> Items { get; } = [];

    #endregion

    #region Public Methods

    public Task<AssetAssignment?> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        Task.FromResult(Items.FirstOrDefault(a => a.Id == id && !a.IsDeleted));

    public Task<AssetAssignment?> GetByIdForUpdateAsync(int id, CancellationToken cancellationToken = default) =>
        GetByIdAsync(id, cancellationToken);

    public Task<bool> ExistsAsync(Expression<Func<AssetAssignment, bool>> predicate, CancellationToken cancellationToken = default) =>
        Task.FromResult(Items.AsQueryable().Where(a => !a.IsDeleted).Any(predicate));

    public Task AddAsync(AssetAssignment entity, CancellationToken cancellationToken = default)
    {
        if (entity.Id == 0)
        {
            entity.Id = Items.Count == 0 ? 1 : Items.Max(a => a.Id) + 1;
        }

        entity.Asset = _assets.Items.First(a => a.Id == entity.AssetId);
        entity.Employee = _employees.Items.First(e => e.Id == entity.EmployeeId);
        entity.AssignedByUser = _users.Items.First(u => u.Id == entity.AssignedByUserId);
        Items.Add(entity);
        return Task.CompletedTask;
    }

    public void Update(AssetAssignment entity)
    {
    }

    public void SoftDelete(AssetAssignment entity) => entity.IsDeleted = true;

    public Task<AssetAssignment?> GetByIdWithDetailsForUpdateAsync(int id, CancellationToken cancellationToken = default) =>
        GetByIdWithDetailsAsync(id, cancellationToken);

    public Task<AssetAssignment?> GetByIdWithDetailsAsync(int id, CancellationToken cancellationToken = default)
    {
        var item = Items.FirstOrDefault(a => a.Id == id && !a.IsDeleted);
        if (item is not null && item.CollectedByUserId.HasValue)
        {
            item.CollectedByUser = _users.Items.FirstOrDefault(u => u.Id == item.CollectedByUserId.Value);
        }

        return Task.FromResult(item);
    }

    public Task<bool> HasActiveAssignmentForAssetAsync(int assetId, CancellationToken cancellationToken = default) =>
        Task.FromResult(Items.Any(a => a.AssetId == assetId && a.ReturnedOn == null && !a.IsDeleted));

    public Task<PagedResult<AssetAssignmentDto>> GetPagedAsync(AssignmentFilterRequest filter, CancellationToken cancellationToken = default) =>
        throw new NotSupportedException();

    public Task<PagedResult<AssetAssignmentDto>> GetByAssetIdAsync(int assetId, PagedRequest request, CancellationToken cancellationToken = default) =>
        throw new NotSupportedException();

    public Task<IReadOnlyList<AssetAssignment>> GetByEmployeeIdAsync(int employeeId, CancellationToken cancellationToken = default) =>
        Task.FromResult<IReadOnlyList<AssetAssignment>>(Items.Where(a => a.EmployeeId == employeeId).ToList());

    #endregion
}
