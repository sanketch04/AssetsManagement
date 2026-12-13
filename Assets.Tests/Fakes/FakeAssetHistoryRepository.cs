using Assets.Common.Responses;
using Assets.Domain.Dtos.History;
using Assets.Domain.Entities;
using Assets.Domain.Interfaces.Repositories;

namespace Assets.Tests.Fakes;

/// <summary>
/// Minimal in-memory append-only history repository test double.
/// </summary>
internal sealed class FakeAssetHistoryRepository : IAssetHistoryRepository
{
    #region Properties

    public List<AssetHistory> Items { get; } = [];

    #endregion

    #region Public Methods

    public Task AddAsync(AssetHistory entry, CancellationToken cancellationToken = default)
    {
        if (entry.Id == 0)
        {
            entry.Id = Items.Count == 0 ? 1 : Items.Max(h => h.Id) + 1;
        }

        if (entry.Assignment is not null && entry.AssignmentId is null)
        {
            entry.AssignmentId = entry.Assignment.Id;
        }

        Items.Add(entry);
        return Task.CompletedTask;
    }

    public Task<PagedResult<AssetHistoryDto>> GetByAssetIdAsync(int assetId, PagedRequest request, CancellationToken cancellationToken = default) =>
        throw new NotSupportedException();

    #endregion
}
