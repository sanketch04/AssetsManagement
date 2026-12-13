using Assets.Common.Responses;
using Assets.Domain.Dtos.History;
using Assets.Domain.Entities;

namespace Assets.Domain.Interfaces.Repositories;

/// <summary>
/// Append-only data-access contract for immutable asset history events.
/// </summary>
public interface IAssetHistoryRepository
{
    #region Public Methods

    /// <summary>
    /// Appends a new history entry to the asset timeline.
    /// </summary>
    Task AddAsync(AssetHistory entry, CancellationToken cancellationToken = default);

    /// <summary>
    /// Returns paginated timeline events for a specific asset, ordered newest first.
    /// </summary>
    Task<PagedResult<AssetHistoryDto>> GetByAssetIdAsync(int assetId, PagedRequest request, CancellationToken cancellationToken = default);

    #endregion
}
