namespace Assets.Common.Constants;

/// <summary>
/// Thresholds and item limits used by dashboard summary queries.
/// </summary>
public static class DashboardConstants
{
    #region Fields

    public const int WarrantyExpiryWindowDays = 30;
    public const int TopWarrantyExpiringCount = 5;
    public const int TopDepartmentsCount = 5;
    public const int RecentAssignmentsCount = 5;
    public const int RecentDamagedReturnsCount = 5;
    public const int RecentActivityFeedCount = 10;
    public const int MaxAssetTagGenerationRetries = 3;

    #endregion
}
