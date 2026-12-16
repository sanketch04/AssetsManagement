using Assets.Common.Constants;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Dashboard;
using Assets.Domain.Enums;
using Assets.Domain.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Assets.Api.Controllers;

[ApiController]
[Route("api/dashboard")]
[Authorize(Roles = RoleNames.SuperAdminOrAdmin)]
public sealed class DashboardController : ControllerBase
{
    #region Fields

    private readonly IDashboardService _dashboardService;

    #endregion

    #region Constructor

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    #endregion

    #region GET Endpoints

    /// <summary>Returns aggregated asset, warranty, department, and recent activity metrics.</summary>
    [HttpGet("summary")]
    public async Task<ActionResult<ApiResponse<DashboardSummaryDto>>> GetSummaryAsync(
        [FromQuery] int? categoryId,
        [FromQuery] AssetScope scope = AssetScope.Company,
        CancellationToken cancellationToken = default)
    {
        var result = await _dashboardService.GetSummaryAsync(scope, categoryId, cancellationToken);
        return Ok(ApiResponse<DashboardSummaryDto>.Ok(result));
    }

    #endregion
}
