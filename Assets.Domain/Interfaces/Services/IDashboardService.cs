using Assets.Domain.Dtos.Dashboard;

namespace Assets.Domain.Interfaces.Services;

/// <summary>
/// Provides aggregated dashboard analytics and recent activity summaries.
/// </summary>
public interface IDashboardService
{
    #region Public Methods

    /// <summary>
    /// Retrieves the executive dashboard summary metrics and breakdowns.
    /// </summary>
    Task<DashboardSummaryDto> GetSummaryAsync(
        int? categoryId = null,
        CancellationToken cancellationToken = default);

    #endregion
}
