namespace Assets.Common.Responses;

/// <summary>
/// Represents a single page of results along with total count metadata.
/// </summary>
/// <typeparam name="T">Item DTO type.</typeparam>
public sealed class PagedResult<T>
{
    #region Constructor

    /// <summary>
    /// Initializes an empty <see cref="PagedResult{T}"/>.
    /// </summary>
    public PagedResult()
    {
    }

    /// <summary>
    /// Initializes a populated <see cref="PagedResult{T}"/>.
    /// </summary>
    public PagedResult(IReadOnlyList<T> items, int totalCount, int page, int pageSize)
    {
        Items = items;
        TotalCount = totalCount;
        Page = page;
        PageSize = pageSize;
    }

    #endregion

    #region Properties

    /// <summary>
    /// Items on the current page.
    /// </summary>
    public IReadOnlyList<T> Items { get; set; } = [];

    /// <summary>
    /// Total matching records across all pages.
    /// </summary>
    public int TotalCount { get; set; }

    /// <summary>
    /// Current 1-based page number.
    /// </summary>
    public int Page { get; set; }

    /// <summary>
    /// Requested page size.
    /// </summary>
    public int PageSize { get; set; }

    /// <summary>
    /// Total number of available pages.
    /// </summary>
    public int TotalPages => PageSize > 0 ? (int)Math.Ceiling(TotalCount / (double)PageSize) : 0;

    /// <summary>
    /// Indicates whether a subsequent page exists.
    /// </summary>
    public bool HasNextPage => Page < TotalPages;

    /// <summary>
    /// Indicates whether a previous page exists.
    /// </summary>
    public bool HasPreviousPage => Page > 1;

    #endregion
}
