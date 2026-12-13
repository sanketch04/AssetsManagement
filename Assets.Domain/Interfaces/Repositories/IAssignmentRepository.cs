using Assets.Common.Responses;
using Assets.Domain.Dtos.Assignments;
using Assets.Domain.Entities;

namespace Assets.Domain.Interfaces.Repositories;

/// <summary>
/// Data-access contract for asset issue and return assignments.
/// </summary>
public interface IAssignmentRepository : IGenericRepository<AssetAssignment>
{
    #region Public Methods

    /// <summary>
    /// Retrieves an assignment with related asset, employee, and user navigations for update.
    /// </summary>
    Task<AssetAssignment?> GetByIdWithDetailsForUpdateAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>
    /// Retrieves an assignment with related asset, employee, and user navigations without tracking.
    /// </summary>
    Task<AssetAssignment?> GetByIdWithDetailsAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>
    /// Checks whether an asset currently has an active (unreturned) assignment.
    /// </summary>
    Task<bool> HasActiveAssignmentForAssetAsync(int assetId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Returns a paginated list of assignments filtered by status, employee, asset, or date range.
    /// </summary>
    Task<PagedResult<AssetAssignmentDto>> GetPagedAsync(AssignmentFilterRequest filter, CancellationToken cancellationToken = default);

    /// <summary>
    /// Returns all assignments for a specific asset, newest first.
    /// </summary>
    Task<PagedResult<AssetAssignmentDto>> GetByAssetIdAsync(int assetId, PagedRequest request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Returns all assignments (active and past) for a specific employee, newest first.
    /// </summary>
    Task<IReadOnlyList<AssetAssignment>> GetByEmployeeIdAsync(int employeeId, CancellationToken cancellationToken = default);

    #endregion
}
