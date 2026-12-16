using Assets.Common.Constants;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Clients;
using Assets.Domain.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Assets.Api.Controllers;

[ApiController]
[Route("api/clients")]
[Authorize(Roles = RoleNames.SuperAdminOrAdmin)]
public sealed class ClientsController : ControllerBase
{
    #region Fields

    private readonly IClientService _clientService;

    #endregion

    #region Constructor

    public ClientsController(IClientService clientService)
    {
        _clientService = clientService;
    }

    #endregion

    #region GET Endpoints

    /// <summary>Returns a paginated list of clients.</summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<ClientListDto>>>> GetAllAsync(
        [FromQuery] PagedRequest request,
        [FromQuery] bool? isActive,
        CancellationToken cancellationToken)
    {
        var result = await _clientService.GetPagedAsync(request, isActive, cancellationToken);
        return Ok(ApiResponse<PagedResult<ClientListDto>>.Ok(result));
    }

    /// <summary>Returns all active clients ordered by name for dropdown selection.</summary>
    [HttpGet("dropdown")]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<ClientLookupDto>>>> DropdownAsync(
        CancellationToken cancellationToken)
    {
        var result = await _clientService.GetActiveDropdownAsync(cancellationToken);
        return Ok(ApiResponse<IReadOnlyList<ClientLookupDto>>.Ok(result));
    }

    /// <summary>Retrieves client details and asset summary counts by ID.</summary>
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ApiResponse<ClientDetailDto>>> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        var result = await _clientService.GetByIdAsync(id, cancellationToken);
        return Ok(ApiResponse<ClientDetailDto>.Ok(result));
    }

    #endregion

    #region POST Endpoints

    /// <summary>Creates a new client company with an auto-generated code (CLI-n).</summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<ClientDetailDto>>> CreateAsync(
        [FromBody] CreateClientDto request,
        CancellationToken cancellationToken)
    {
        var result = await _clientService.CreateAsync(request, cancellationToken);
        return StatusCode(StatusCodes.Status201Created, ApiResponse<ClientDetailDto>.Ok(result, AppMessages.ClientCreated));
    }

    #endregion

    #region PUT Endpoints

    /// <summary>Updates client contact details and active status.</summary>
    [HttpPut("{id:int}")]
    public async Task<ActionResult<ApiResponse<ClientDetailDto>>> UpdateAsync(
        int id,
        [FromBody] UpdateClientDto request,
        CancellationToken cancellationToken)
    {
        var result = await _clientService.UpdateAsync(id, request, cancellationToken);
        return Ok(ApiResponse<ClientDetailDto>.Ok(result, AppMessages.ClientUpdated));
    }

    #endregion

    #region DELETE Endpoints

    /// <summary>Deactivates a client when none of its assets are currently assigned.</summary>
    [HttpDelete("{id:int}")]
    public async Task<ActionResult<ApiResponse<object?>>> DeactivateAsync(int id, CancellationToken cancellationToken)
    {
        await _clientService.DeactivateAsync(id, cancellationToken);
        return Ok(ApiResponse<object?>.Ok(null, AppMessages.ClientDeactivated));
    }

    #endregion
}
