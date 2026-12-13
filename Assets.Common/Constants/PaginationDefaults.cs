namespace Assets.Common.Constants;

/// <summary>
/// Defines pagination and sorting defaults across paged list endpoints.
/// </summary>
public static class PaginationDefaults
{
    #region Fields

    /// <summary>
    /// Default 1-based page number.
    /// </summary>
    public const int DefaultPage = 1;

    /// <summary>
    /// Default number of items returned per page.
    /// </summary>
    public const int DefaultPageSize = 20;

    /// <summary>
    /// Maximum allowed page size to protect database queries.
    /// </summary>
    public const int MaxPageSize = 100;

    /// <summary>
    /// Maximum number of records returned by autocomplete search endpoints.
    /// </summary>
    public const int AutocompleteLimit = 10;

    /// <summary>
    /// Ascending sort direction token.
    /// </summary>
    public const string Ascending = "asc";

    /// <summary>
    /// Descending sort direction token.
    /// </summary>
    public const string Descending = "desc";

    #endregion
}
