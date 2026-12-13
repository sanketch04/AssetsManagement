using Assets.Common.Responses;
using Assets.Domain.Dtos.Assets;
using Assets.Domain.Dtos.Assignments;
using Assets.Domain.Dtos.History;

namespace Assets.Domain.Interfaces.Services;

public interface IAssetService
{
    #region Public Methods

    /// <summary>Returns a paginated, filtered list of assets.</summary>
    Task<PagedResult<AssetListDto>> GetPagedAsync(AssetFilterRequest filter, CancellationToken cancellationToken = default);

    /// <summary>Retrieves full asset details by ID.</summary>
    Task<AssetDetailDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>Registers a new asset with auto-generated tag, specification validation, and initial history entry.</summary>
    Task<AssetDetailDto> CreateAsync(CreateAssetDto request, CancellationToken cancellationToken = default);

    /// <summary>Updates an existing asset, enforcing retired and category-change restrictions.</summary>
    Task<AssetDetailDto> UpdateAsync(int id, UpdateAssetDto request, CancellationToken cancellationToken = default);

    /// <summary>Soft-deletes an asset that is not currently assigned.</summary>
    Task DeleteAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>Retires an unassigned asset and records a history entry.</summary>
    Task<AssetDetailDto> RetireAsync(int id, AssetRetireRequestDto request, CancellationToken cancellationToken = default);

    /// <summary>Moves an available asset into UnderRepair status with a reason.</summary>
    Task<AssetDetailDto> SendToRepairAsync(int id, AssetSendToRepairDto request, CancellationToken cancellationToken = default);

    /// <summary>Marks an asset under repair as repaired and returns it to Available status.</summary>
    Task<AssetDetailDto> MarkRepairedAsync(int id, AssetMarkRepairedDto request, CancellationToken cancellationToken = default);

    /// <summary>Uploads or replaces an image for a non-retired asset.</summary>
    Task<AssetDetailDto> UploadImageAsync(int id, Stream content, string fileName, long length, CancellationToken cancellationToken = default);

    /// <summary>Removes the image from a non-retired asset.</summary>
    Task<AssetDetailDto> RemoveImageAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>Returns the immutable audit timeline for an asset, newest first.</summary>
    Task<PagedResult<AssetHistoryDto>> GetHistoryAsync(int id, PagedRequest request, CancellationToken cancellationToken = default);

    /// <summary>Returns assignment cycles for an asset.</summary>
    Task<PagedResult<AssetAssignmentDto>> GetAssignmentsAsync(int id, PagedRequest request, CancellationToken cancellationToken = default);

    #endregion
}
