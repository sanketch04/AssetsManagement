using Assets.Common.Constants;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Employees;
using Assets.Domain.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Assets.Api.Controllers;

[ApiController]
[Route("api/employees")]
[Authorize(Roles = RoleNames.SuperAdminOrAdmin)]
public sealed class EmployeesController : ControllerBase
{
    #region Fields

    private readonly IEmployeeService _employeeService;

    #endregion

    #region Constructor

    public EmployeesController(IEmployeeService employeeService)
    {
        _employeeService = employeeService;
    }

    #endregion

    #region GET Endpoints

    /// <summary>Returns a paginated list of employees.</summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<EmployeeDto>>>> GetAllAsync(
        [FromQuery] PagedRequest request,
        [FromQuery] string? department,
        [FromQuery] bool? isActive,
        CancellationToken cancellationToken)
    {
        var result = await _employeeService.GetPagedAsync(request, department, isActive, cancellationToken);
        return Ok(ApiResponse<PagedResult<EmployeeDto>>.Ok(result));
    }

    /// <summary>Returns top 10 active employees matching name, employee code, or email for autocomplete.</summary>
    [HttpGet("search")]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<EmployeeLookupDto>>>> SearchAsync(
        [FromQuery] string q = "",
        CancellationToken cancellationToken = default)
    {
        var result = await _employeeService.SearchActiveAsync(q, cancellationToken);
        return Ok(ApiResponse<IReadOnlyList<EmployeeLookupDto>>.Ok(result));
    }

    /// <summary>Returns all active employees ordered by full name for dropdown selection.</summary>
    [HttpGet("dropdown")]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<EmployeeLookupDto>>>> DropdownAsync(
        CancellationToken cancellationToken)
    {
        var result = await _employeeService.GetActiveDropdownAsync(cancellationToken);
        return Ok(ApiResponse<IReadOnlyList<EmployeeLookupDto>>.Ok(result));
    }

    /// <summary>Retrieves an employee by ID.</summary>
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ApiResponse<EmployeeDto>>> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        var result = await _employeeService.GetByIdAsync(id, cancellationToken);
        return Ok(ApiResponse<EmployeeDto>.Ok(result));
    }

    /// <summary>Returns currently held and historical assets for an employee.</summary>
    [HttpGet("{id:int}/assets")]
    public async Task<ActionResult<ApiResponse<EmployeeAssetOverviewDto>>> GetEmployeeAssetsAsync(
        int id,
        CancellationToken cancellationToken)
    {
        var result = await _employeeService.GetEmployeeAssetsAsync(id, cancellationToken);
        return Ok(ApiResponse<EmployeeAssetOverviewDto>.Ok(result));
    }

    #endregion

    #region POST Endpoints

    /// <summary>Creates a new company employee.</summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<EmployeeDto>>> CreateAsync(
        [FromBody] CreateEmployeeDto request,
        CancellationToken cancellationToken)
    {
        var result = await _employeeService.CreateAsync(request, cancellationToken);
        return StatusCode(StatusCodes.Status201Created, ApiResponse<EmployeeDto>.Ok(result, AppMessages.EmployeeCreated));
    }

    #endregion

    #region PUT Endpoints

    /// <summary>Updates an existing employee record.</summary>
    [HttpPut("{id:int}")]
    public async Task<ActionResult<ApiResponse<EmployeeDto>>> UpdateAsync(
        int id,
        [FromBody] UpdateEmployeeDto request,
        CancellationToken cancellationToken)
    {
        var result = await _employeeService.UpdateAsync(id, request, cancellationToken);
        return Ok(ApiResponse<EmployeeDto>.Ok(result, AppMessages.EmployeeUpdated));
    }

    #endregion

    #region DELETE Endpoints

    /// <summary>Deactivates an employee who has no active asset assignments.</summary>
    [HttpDelete("{id:int}")]
    public async Task<ActionResult<ApiResponse<object?>>> DeactivateAsync(int id, CancellationToken cancellationToken)
    {
        await _employeeService.DeactivateAsync(id, cancellationToken);
        return Ok(ApiResponse<object?>.Ok(null, AppMessages.EmployeeDeactivated));
    }

    #endregion
}
