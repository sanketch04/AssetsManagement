using System.Linq.Expressions;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Assets;
using Assets.Domain.Entities;
using Assets.Domain.Interfaces.Repositories;

namespace Assets.Tests.Fakes;

/// <summary>
/// Minimal in-memory asset repository test double.
/// </summary>
internal sealed class FakeAssetRepository : IAssetRepository
{
    #region Properties

    public List<Asset> Items { get; } = [];

    #endregion

    #region Public Methods

    public Task<Asset?> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        Task.FromResult(Items.FirstOrDefault(a => a.Id == id && !a.IsDeleted));

    public Task<Asset?> GetByIdForUpdateAsync(int id, CancellationToken cancellationToken = default) =>
        GetByIdAsync(id, cancellationToken);

    public Task<bool> ExistsAsync(Expression<Func<Asset, bool>> predicate, CancellationToken cancellationToken = default) =>
        Task.FromResult(Items.AsQueryable().Where(a => !a.IsDeleted).Any(predicate));

    public Task AddAsync(Asset entity, CancellationToken cancellationToken = default)
    {
        if (entity.Id == 0)
        {
            entity.Id = Items.Count == 0 ? 1 : Items.Max(a => a.Id) + 1;
        }

        Items.Add(entity);
        return Task.CompletedTask;
    }

    public void Update(Asset entity)
    {
    }

    public void SoftDelete(Asset entity) => entity.IsDeleted = true;

    public Task<PagedResult<AssetListDto>> GetPagedAsync(AssetFilterRequest filter, CancellationToken cancellationToken = default) =>
        throw new NotSupportedException();

    public Task<Asset?> GetDetailByIdAsync(int id, CancellationToken cancellationToken = default) =>
        GetByIdAsync(id, cancellationToken);

    public Task<Asset?> GetWithCategoryForUpdateAsync(int id, CancellationToken cancellationToken = default) =>
        GetByIdAsync(id, cancellationToken);

    public Task<bool> SerialNumberExistsAsync(string serialNumber, int? excludeId = null, CancellationToken cancellationToken = default) =>
        Task.FromResult(false);

    public Task<bool> HasAnyAssignmentHistoryAsync(int assetId, CancellationToken cancellationToken = default) =>
        Task.FromResult(false);

    public Task<string> GenerateNextAssetTagAsync(string categoryCode, CancellationToken cancellationToken = default) =>
        Task.FromResult($"AST-{categoryCode}-00001");

    #endregion
}
