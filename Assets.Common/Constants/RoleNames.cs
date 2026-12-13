namespace Assets.Common.Constants;

public static class RoleNames
{
    #region Fields

    public const string SuperAdmin = "SuperAdmin";
    public const string Admin = "Admin";
    public const string SuperAdminOrAdmin = $"{SuperAdmin},{Admin}";

    #endregion
}
