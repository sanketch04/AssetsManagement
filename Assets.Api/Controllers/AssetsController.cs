using Assets.Common.Constants;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Assets;
using Assets.Domain.Dtos.Assignments;
using Assets.Domain.Dtos.History;
using Assets.Domain.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Assets.Api.Controllers;

[ApiController]
[Route("api/assets")]
[Authorize(Roles = RoleNames.SuperAdminOrAdmin)]
public sealed class AssetsController : ControllerBase
{
    #region Fields

    private readonly IAssetService _assetService;

    #endregion

    #region Constructor

    public AssetsController(IAssetService assetService)
    {
        _assetService = assetService;
    }

    #endregion

    #region GET Endpoints

    /// <summary>Returns a paginated, filtered list of assets.</summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<AssetListDto>>>> GetAllAsync(
        [FromQuery] AssetFilterRequest filter,
        CancellationToken cancellationToken)
    {
        var result = await _assetService.GetPagedAsync(filter, cancellationToken);
        return Ok(ApiResponse<PagedResult<AssetListDto>>.Ok(result));
    }

    /// <summary>Retrieves full asset details by ID.</summary>
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ApiResponse<AssetDetailDto>>> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        var result = await _assetService.GetByIdAsync(id, cancellationToken);
        return Ok(ApiResponse<AssetDetailDto>.Ok(result));
    }

    /// <summary>Returns the immutable audit timeline for an asset, newest first.</summary>
    [HttpGet("{id:int}/history")]
    public async Task<ActionResult<ApiResponse<PagedResult<AssetHistoryDto>>>> GetHistoryAsync(
        int id,
        [FromQuery] PagedRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _assetService.GetHistoryAsync(id, request, cancellationToken);
        return Ok(ApiResponse<PagedResult<AssetHistoryDto>>.Ok(result));
    }

    /// <summary>Returns assignment cycles for an asset.</summary>
    [HttpGet("{id:int}/assignments")]
    public async Task<ActionResult<ApiResponse<PagedResult<AssetAssignmentDto>>>> GetAssignmentsAsync(
        int id,
        [FromQuery] PagedRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _assetService.GetAssignmentsAsync(id, request, cancellationToken);
        return Ok(ApiResponse<PagedResult<AssetAssignmentDto>>.Ok(result));
    }

    #endregion

    #region POST Endpoints

    /// <summary>Registers a new asset with an auto-generated tag and specification validation.</summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<AssetDetailDto>>> CreateAsync(
        [FromBody] CreateAssetDto request,
        CancellationToken cancellationToken)
    {
        var result = await _assetService.CreateAsync(request, cancellationToken);
        return StatusCode(StatusCodes.Status201Created, ApiResponse<AssetDetailDto>.Ok(result, AppMessages.AssetCreated));
    }

    /// <summary>Uploads or replaces an image for a non-retired asset.</summary>
    [HttpPost("{id:int}/image")]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult<ApiResponse<AssetDetailDto>>> UploadImageAsync(
        int id,
        IFormFile file,
        CancellationToken cancellationToken)
    {
        await using var stream = file.OpenReadStream();
        var result = await _assetService.UploadImageAsync(id, stream, file.FileName, file.Length, cancellationToken);
        return Ok(ApiResponse<AssetDetailDto>.Ok(result, AppMessages.AssetImageUploaded));
    }

    /// <summary>Retires an unassigned asset.</summary>
    [HttpPost("{id:int}/retire")]
    public async Task<ActionResult<ApiResponse<AssetDetailDto>>> RetireAsync(
        int id,
        [FromBody] AssetRetireRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await _assetService.RetireAsync(id, request, cancellationToken);
        return Ok(ApiResponse<AssetDetailDto>.Ok(result, AppMessages.AssetRetired));
    }

    /// <summary>Moves an available asset to UnderRepair status.</summary>
    [HttpPost("{id:int}/send-to-repair")]
    public async Task<ActionResult<ApiResponse<AssetDetailDto>>> SendToRepairAsync(
        int id,
        [FromBody] AssetSendToRepairDto request,
        CancellationToken cancellationToken)
    {
        var result = await _assetService.SendToRepairAsync(id, request, cancellationToken);
        return Ok(ApiResponse<AssetDetailDto>.Ok(result, AppMessages.AssetSentToRepair));
    }

    /// <summary>Marks an asset under repair as repaired and returns it to Available status.</summary>
    [HttpPost("{id:int}/mark-repaired")]
    public async Task<ActionResult<ApiResponse<AssetDetailDto>>> MarkRepairedAsync(
        int id,
        [FromBody] AssetMarkRepairedDto request,
        CancellationToken cancellationToken)
    {
        var result = await _assetService.MarkRepairedAsync(id, request, cancellationToken);
        return Ok(ApiResponse<AssetDetailDto>.Ok(result, AppMessages.AssetMarkedRepaired));
    }

    #endregion

    #region PUT Endpoints

    /// <summary>Updates an existing non-retired asset.</summary>
    [HttpPut("{id:int}")]
    public async Task<ActionResult<ApiResponse<AssetDetailDto>>> UpdateAsync(
        int id,
        [FromBody] UpdateAssetDto request,
        CancellationToken cancellationToken)
    {
        var result = await _assetService.UpdateAsync(id, request, cancellationToken);
        return Ok(ApiResponse<AssetDetailDto>.Ok(result, AppMessages.AssetUpdated));
    }

    #endregion

    #region DELETE Endpoints

    /// <summary>Soft-deletes an unassigned asset.</summary>
    [HttpDelete("{id:int}")]
    public async Task<ActionResult<ApiResponse<object?>>> DeleteAsync(int id, CancellationToken cancellationToken)
    {
        await _assetService.DeleteAsync(id, cancellationToken);
        return Ok(ApiResponse<object?>.Ok(null, AppMessages.AssetDeleted));
    }

    /// <summary>Removes the image from a non-retired asset.</summary>
    [HttpDelete("{id:int}/image")]
    public async Task<ActionResult<ApiResponse<AssetDetailDto>>> RemoveImageAsync(
        int id,
        CancellationToken cancellationToken)
    {
        var result = await _assetService.RemoveImageAsync(id, cancellationToken);
        return Ok(ApiResponse<AssetDetailDto>.Ok(result, AppMessages.AssetImageRemoved));
    }

    #endregion
}
