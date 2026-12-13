using Assets.Common.Constants;

namespace Assets.Common.Responses;

/// <summary>
/// Base query parameters for paginated, searchable, and sortable endpoints.
/// </summary>
public class PagedRequest
{
    #region Fields

    private int _page = PaginationDefaults.DefaultPage;
    private int _pageSize = PaginationDefaults.DefaultPageSize;

    #endregion

    #region Properties

    /// <summary>
    /// 1-based page number.
    /// </summary>
    public int Page
    {
        get => _page;
        set => _page = value < PaginationDefaults.DefaultPage ? PaginationDefaults.DefaultPage : value;
    }

    /// <summary>
    /// Number of items per page (clamped to maximum allowed page size).
    /// </summary>
    public int PageSize
    {
        get => _pageSize;
        set => _pageSize = value switch
        {
            < 1 => PaginationDefaults.DefaultPageSize,
            > PaginationDefaults.MaxPageSize => PaginationDefaults.MaxPageSize,
            _ => value
        };
    }

    /// <summary>
    /// Optional free-text search term.
    /// </summary>
    public string? Search { get; set; }

    /// <summary>
    /// Optional property name to sort by.
    /// </summary>
    public string? SortBy { get; set; }

    /// <summary>
    /// Sort direction (<c>asc</c> or <c>desc</c>).
    /// </summary>
    public string SortDirection { get; set; } = PaginationDefaults.Descending;

    #endregion
}
