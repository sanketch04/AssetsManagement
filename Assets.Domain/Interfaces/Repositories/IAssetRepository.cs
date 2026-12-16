using Assets.Common.Responses;
using Assets.Domain.Dtos.Assets;
using Assets.Domain.Entities;

namespace Assets.Domain.Interfaces.Repositories;

/// <summary>
/// Data-access contract for assets.
/// </summary>
public interface IAssetRepository : IGenericRepository<Asset>
{
    #region Public Methods

    /// <summary>
    /// Returns a paginated, filtered list of assets projected to list DTOs.
    /// </summary>
    Task<PagedResult<AssetListDto>> GetPagedAsync(AssetFilterRequest filter, CancellationToken cancellationToken = default);

    /// <summary>
    /// Retrieves an asset with its category and active assignment details for read-only display.
    /// </summary>
    Task<Asset?> GetDetailByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>
    /// Retrieves an asset with its category tracked for updates and lifecycle transitions.
    /// </summary>
    Task<Asset?> GetWithCategoryForUpdateAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>
    /// Checks whether an active serial number already exists (optionally excluding an asset ID).
    /// </summary>
    Task<bool> SerialNumberExistsAsync(string serialNumber, int? excludeId = null, CancellationToken cancellationToken = default);

    /// <summary>
    /// Checks whether an asset has any assignment history (active or returned).
    /// </summary>
    Task<bool> HasAnyAssignmentHistoryAsync(int assetId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Generates the next sequential asset tag for a given category across all historical records in the ownership scope.
    /// </summary>
    Task<string> GenerateNextAssetTagAsync(string categoryCode, bool isClientAsset = false, CancellationToken cancellationToken = default);

    #endregion
}
