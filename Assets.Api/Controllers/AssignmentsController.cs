using Assets.Common.Constants;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Assignments;
using Assets.Domain.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Assets.Api.Controllers;

/// <summary>
/// Manages asset issue and collection/return workflows.
/// </summary>
[ApiController]
[Route("api/assignments")]
[Authorize(Roles = RoleNames.SuperAdminOrAdmin)]
public sealed class AssignmentsController : ControllerBase
{
    #region Fields

    private readonly IAssignmentService _assignmentService;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="AssignmentsController"/>.
    /// </summary>
    public AssignmentsController(IAssignmentService assignmentService)
    {
        _assignmentService = assignmentService;
    }

    #endregion

    #region GET Endpoints

    /// <summary>
    /// Returns a paginated, filtered list of asset assignments.
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<AssetAssignmentDto>>>> GetAllAsync(
        [FromQuery] AssignmentFilterRequest filter,
        CancellationToken cancellationToken)
    {
        var result = await _assignmentService.GetPagedAsync(filter, cancellationToken);
        return Ok(ApiResponse<PagedResult<AssetAssignmentDto>>.Ok(result));
    }

    #endregion

    #region POST Endpoints

    /// <summary>
    /// Assigns an available asset to an active employee.
    /// </summary>
    [HttpPost("assign")]
    public async Task<ActionResult<ApiResponse<AssetAssignmentDto>>> AssignAsync(
        [FromBody] AssignAssetDto request,
        CancellationToken cancellationToken)
    {
        var result = await _assignmentService.AssignAsync(request, cancellationToken);
        return StatusCode(StatusCodes.Status201Created, ApiResponse<AssetAssignmentDto>.Ok(result, AppMessages.AssetAssigned));
    }

    /// <summary>
    /// Collects an active asset assignment and updates asset condition and status.
    /// </summary>
    [HttpPost("{id:int}/return")]
    public async Task<ActionResult<ApiResponse<AssetAssignmentDto>>> ReturnAsync(
        int id,
        [FromBody] ReturnAssetDto request,
        CancellationToken cancellationToken)
    {
        var result = await _assignmentService.ReturnAsync(id, request, cancellationToken);
        return Ok(ApiResponse<AssetAssignmentDto>.Ok(result, AppMessages.AssetReturned));
    }

    #endregion
}
