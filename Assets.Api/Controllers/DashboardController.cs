using Assets.Common.Constants;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Dashboard;
using Assets.Domain.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Assets.Api.Controllers;

/// <summary>
/// Exposes aggregated dashboard analytics and status summaries.
/// </summary>
[ApiController]
[Route("api/dashboard")]
[Authorize(Roles = RoleNames.SuperAdminOrAdmin)]
public sealed class DashboardController : ControllerBase
{
    #region Fields

    private readonly IDashboardService _dashboardService;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="DashboardController"/>.
    /// </summary>
    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    #endregion

    #region GET Endpoints

    /// <summary>
    /// Returns aggregated asset, warranty, department, and recent activity metrics.
    /// </summary>
    [HttpGet("summary")]
    public async Task<ActionResult<ApiResponse<DashboardSummaryDto>>> GetSummaryAsync(CancellationToken cancellationToken)
    {
        var result = await _dashboardService.GetSummaryAsync(cancellationToken);
        return Ok(ApiResponse<DashboardSummaryDto>.Ok(result));
    }

    #endregion
}
