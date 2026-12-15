using Assets.Domain.Dtos.Dashboard;

namespace Assets.Domain.Interfaces.Repositories;

/// <summary>
/// Data-access contract for aggregated dashboard analytics queries.
/// </summary>
public interface IDashboardRepository
{
    #region Public Methods

    /// <summary>
    /// Computes aggregated dashboard metrics, breakdowns, warranty alerts, and recent activity feeds.
    /// </summary>
    Task<DashboardSummaryDto> GetSummaryAsync(
        DateTime utcNow,
        int? categoryId = null,
        CancellationToken cancellationToken = default);

    #endregion
}
