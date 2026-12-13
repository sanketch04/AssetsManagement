using Assets.Common.Responses;
using Assets.Domain.Dtos.History;
using Assets.Domain.Entities;
using Assets.Domain.Interfaces.Repositories;
using Assets.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Assets.Infrastructure.Repositories;

/// <summary>
/// Append-only EF Core repository for immutable <see cref="AssetHistory"/> records.
/// </summary>
public sealed class AssetHistoryRepository : IAssetHistoryRepository
{
    #region Fields

    private readonly AssetsDbContext _dbContext;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="AssetHistoryRepository"/>.
    /// </summary>
    public AssetHistoryRepository(AssetsDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    #endregion

    #region Public Methods

    /// <inheritdoc />
    public async Task AddAsync(AssetHistory entry, CancellationToken cancellationToken = default)
    {
        await _dbContext.AssetHistories.AddAsync(entry, cancellationToken);
    }

    /// <inheritdoc />
    public async Task<PagedResult<AssetHistoryDto>> GetByAssetIdAsync(
        int assetId,
        PagedRequest request,
        CancellationToken cancellationToken = default)
    {
        var query = _dbContext.AssetHistories
            .AsNoTracking()
            .Where(h => h.AssetId == assetId)
            .OrderByDescending(h => h.EventOn)
            .ThenByDescending(h => h.Id);

        var totalCount = await query.CountAsync(cancellationToken);
        var items = await query
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(h => new AssetHistoryDto
            {
                Id = h.Id,
                AssetId = h.AssetId,
                AssetTag = h.Asset.AssetTag,
                AssetName = h.Asset.Name,
                EventType = h.EventType,
                Description = h.Description,
                EmployeeId = h.EmployeeId,
                EmployeeName = h.Employee != null ? h.Employee.FullName : null,
                AssignmentId = h.AssignmentId,
                PerformedByUserId = h.PerformedByUserId,
                PerformedByName = h.PerformedByUser.FullName,
                EventOn = h.EventOn
            })
            .ToListAsync(cancellationToken);

        return new PagedResult<AssetHistoryDto>(items, totalCount, request.Page, request.PageSize);
    }

    #endregion
}
