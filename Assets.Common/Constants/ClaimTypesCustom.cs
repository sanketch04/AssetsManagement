namespace Assets.Common.Constants;

/// <summary>
/// Defines custom JWT claim type names used across authentication and authorization.
/// </summary>
public static class ClaimTypesCustom
{
    #region Fields

    /// <summary>
    /// Claim key storing the authenticated user's database identifier.
    /// </summary>
    public const string UserId = "uid";

    /// <summary>
    /// Claim key storing the authenticated user's email address.
    /// </summary>
    public const string Email = "email";

    /// <summary>
    /// Claim key storing the authenticated user's full name.
    /// </summary>
    public const string FullName = "full_name";

    /// <summary>
    /// Claim key storing the authenticated user's role.
    /// </summary>
    public const string Role = "role";

    #endregion
}
