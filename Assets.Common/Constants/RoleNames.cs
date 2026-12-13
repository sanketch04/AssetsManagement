namespace Assets.Common.Constants;

/// <summary>
/// Defines system role names and combined authorization policy strings.
/// </summary>
public static class RoleNames
{
    #region Fields

    /// <summary>
    /// Full-privilege system administrator role.
    /// </summary>
    public const string SuperAdmin = "SuperAdmin";

    /// <summary>
    /// Operational asset administrator role.
    /// </summary>
    public const string Admin = "Admin";

    /// <summary>
    /// Comma-separated roles allowed to access standard operational endpoints.
    /// </summary>
    public const string SuperAdminOrAdmin = $"{SuperAdmin},{Admin}";

    #endregion
}
