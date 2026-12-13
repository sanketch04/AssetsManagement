using Assets.Common.Helpers;
using Assets.Domain.Dtos.Dashboard;
using Assets.Domain.Interfaces.Repositories;
using Assets.Domain.Interfaces.Services;

namespace Assets.Infrastructure.Services;

/// <summary>
/// Provides executive dashboard summary metrics and recent activity feeds.
/// </summary>
public sealed class DashboardService : IDashboardService
{
    #region Fields

    private readonly IUnitOfWork _unitOfWork;
    private readonly IClock _clock;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="DashboardService"/>.
    /// </summary>
    public DashboardService(IUnitOfWork unitOfWork, IClock clock)
    {
        _unitOfWork = unitOfWork;
        _clock = clock;
    }

    #endregion

    #region Public Methods

    /// <inheritdoc />
    public Task<DashboardSummaryDto> GetSummaryAsync(CancellationToken cancellationToken = default)
    {
        return _unitOfWork.Dashboard.GetSummaryAsync(_clock.UtcNow, cancellationToken);
    }

    #endregion
}
