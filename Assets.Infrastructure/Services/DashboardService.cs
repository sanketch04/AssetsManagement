using Assets.Common.Helpers;
using Assets.Domain.Dtos.Dashboard;
using Assets.Domain.Enums;
using Assets.Domain.Interfaces.Repositories;
using Assets.Domain.Interfaces.Services;

namespace Assets.Infrastructure.Services;

public sealed class DashboardService : IDashboardService
{
    #region Fields

    private readonly IUnitOfWork _unitOfWork;
    private readonly IClock _clock;

    #endregion

    #region Constructor

    public DashboardService(IUnitOfWork unitOfWork, IClock clock)
    {
        _unitOfWork = unitOfWork;
        _clock = clock;
    }

    #endregion

    #region Public Methods

    public Task<DashboardSummaryDto> GetSummaryAsync(
        AssetScope scope = AssetScope.Company,
        int? categoryId = null,
        CancellationToken cancellationToken = default)
    {
        return _unitOfWork.Dashboard.GetSummaryAsync(_clock.UtcNow, scope, categoryId, cancellationToken);
    }

    #endregion
}
