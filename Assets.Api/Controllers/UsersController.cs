using Assets.Common.Constants;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Users;
using Assets.Domain.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Assets.Api.Controllers;

/// <summary>
/// Manages system user accounts (SuperAdmin-only).
/// </summary>
[ApiController]
[Route("api/users")]
[Authorize(Roles = RoleNames.SuperAdmin)]
public sealed class UsersController : ControllerBase
{
    #region Fields

    private readonly IUserService _userService;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="UsersController"/>.
    /// </summary>
    public UsersController(IUserService userService)
    {
        _userService = userService;
    }

    #endregion

    #region GET Endpoints

    /// <summary>
    /// Returns a paginated list of system administrator users.
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<UserDto>>>> GetAllAsync(
        [FromQuery] PagedRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _userService.GetPagedAsync(request, cancellationToken);
        return Ok(ApiResponse<PagedResult<UserDto>>.Ok(result));
    }

    /// <summary>
    /// Retrieves a system user by ID.
    /// </summary>
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ApiResponse<UserDto>>> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        var result = await _userService.GetByIdAsync(id, cancellationToken);
        return Ok(ApiResponse<UserDto>.Ok(result));
    }

    #endregion

    #region POST Endpoints

    /// <summary>
    /// Creates a new Admin user account.
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<UserDto>>> CreateAsync(
        [FromBody] CreateUserDto request,
        CancellationToken cancellationToken)
    {
        var result = await _userService.CreateAsync(request, cancellationToken);
        return StatusCode(StatusCodes.Status201Created, ApiResponse<UserDto>.Ok(result, AppMessages.UserCreated));
    }

    /// <summary>
    /// Resets a system user's password.
    /// </summary>
    [HttpPost("{id:int}/reset-password")]
    public async Task<ActionResult<ApiResponse<object?>>> ResetPasswordAsync(
        int id,
        [FromBody] ResetPasswordDto request,
        CancellationToken cancellationToken)
    {
        await _userService.ResetPasswordAsync(id, request, cancellationToken);
        return Ok(ApiResponse<object?>.Ok(null, AppMessages.PasswordResetSuccess));
    }

    #endregion

    #region PUT Endpoints

    /// <summary>
    /// Updates an existing system user's name, role, or active status.
    /// </summary>
    [HttpPut("{id:int}")]
    public async Task<ActionResult<ApiResponse<UserDto>>> UpdateAsync(
        int id,
        [FromBody] UpdateUserDto request,
        CancellationToken cancellationToken)
    {
        var result = await _userService.UpdateAsync(id, request, cancellationToken);
        return Ok(ApiResponse<UserDto>.Ok(result, AppMessages.UserUpdated));
    }

    #endregion

    #region DELETE Endpoints

    /// <summary>
    /// Deactivates a system user account.
    /// </summary>
    [HttpDelete("{id:int}")]
    public async Task<ActionResult<ApiResponse<object?>>> DeactivateAsync(int id, CancellationToken cancellationToken)
    {
        await _userService.DeactivateAsync(id, cancellationToken);
        return Ok(ApiResponse<object?>.Ok(null, AppMessages.UserDeactivated));
    }

    #endregion
}
