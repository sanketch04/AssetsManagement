using Assets.Common.Constants;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Auth;
using Assets.Domain.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Assets.Api.Controllers;

/// <summary>
/// Handles authentication and current-user profile endpoints.
/// </summary>
[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    #region Fields

    private readonly IAuthService _authService;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="AuthController"/>.
    /// </summary>
    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    #endregion

    #region GET Endpoints

    /// <summary>
    /// Returns the currently authenticated administrator's profile.
    /// </summary>
    [HttpGet("me")]
    [Authorize(Roles = RoleNames.SuperAdminOrAdmin)]
    public async Task<ActionResult<ApiResponse<CurrentUserDto>>> MeAsync(CancellationToken cancellationToken)
    {
        var result = await _authService.GetCurrentUserAsync(cancellationToken);
        return Ok(ApiResponse<CurrentUserDto>.Ok(result));
    }

    #endregion

    #region POST Endpoints

    /// <summary>
    /// Authenticates an administrator account and issues a JWT bearer token.
    /// </summary>
    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<AuthResponseDto>>> LoginAsync(
        [FromBody] LoginRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await _authService.LoginAsync(request, cancellationToken);
        return Ok(ApiResponse<AuthResponseDto>.Ok(result, AppMessages.LoginSuccess));
    }

    #endregion
}
