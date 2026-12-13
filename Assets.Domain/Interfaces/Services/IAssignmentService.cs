using Assets.Common.Responses;
using Assets.Domain.Dtos.Assignments;

namespace Assets.Domain.Interfaces.Services;

/// <summary>
/// Manages issuing assets to employees and collecting returns with damage tracking.
/// </summary>
public interface IAssignmentService
{
    #region Public Methods

    /// <summary>
    /// Returns a paginated, filtered list of asset assignments.
    /// </summary>
    Task<PagedResult<AssetAssignmentDto>> GetPagedAsync(AssignmentFilterRequest filter, CancellationToken cancellationToken = default);

    /// <summary>
    /// Assigns an available asset to an active employee inside a single transaction.
    /// </summary>
    Task<AssetAssignmentDto> AssignAsync(AssignAssetDto request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Collects an active asset assignment, updates asset condition/status, and logs timeline history.
    /// </summary>
    Task<AssetAssignmentDto> ReturnAsync(int assignmentId, ReturnAssetDto request, CancellationToken cancellationToken = default);

    #endregion
}
