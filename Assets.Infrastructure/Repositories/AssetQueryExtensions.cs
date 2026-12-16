using Assets.Domain.Entities;
using Assets.Domain.Enums;

namespace Assets.Infrastructure.Repositories;

internal static class AssetQueryExtensions
{
    #region Public Methods

    public static IQueryable<Asset> WhereInScope(
        this IQueryable<Asset> query,
        AssetScope scope,
        int? clientId = null)
    {
        if (scope == AssetScope.Client)
        {
            query = query.Where(a => a.ClientId != null);
            if (clientId.HasValue)
            {
                query = query.Where(a => a.ClientId == clientId.Value);
            }

            return query;
        }

        return query.Where(a => a.ClientId == null);
    }

    public static IQueryable<AssetAssignment> WhereInScope(
        this IQueryable<AssetAssignment> query,
        AssetScope scope,
        int? clientId = null)
    {
        if (scope == AssetScope.Client)
        {
            query = query.Where(a => a.Asset.ClientId != null);
            if (clientId.HasValue)
            {
                query = query.Where(a => a.Asset.ClientId == clientId.Value);
            }

            return query;
        }

        return query.Where(a => a.Asset.ClientId == null);
    }

    public static IQueryable<AssetHistory> WhereInScope(
        this IQueryable<AssetHistory> query,
        AssetScope scope,
        int? clientId = null)
    {
        if (scope == AssetScope.Client)
        {
            query = query.Where(h => h.Asset.ClientId != null);
            if (clientId.HasValue)
            {
                query = query.Where(h => h.Asset.ClientId == clientId.Value);
            }

            return query;
        }

        return query.Where(h => h.Asset.ClientId == null);
    }

    #endregion
}
