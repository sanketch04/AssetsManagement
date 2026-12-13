namespace Assets.Common.Responses;

public class PagedRequest
{
    #region Fields

    private const int DefaultPage = 1;
    private const int DefaultPageSize = 20;
    private const int MaxPageSize = 100;

    private int _page = DefaultPage;
    private int _pageSize = DefaultPageSize;

    #endregion

    #region Properties

    public int Page
    {
        get => _page;
        set => _page = value < DefaultPage ? DefaultPage : value;
    }

    public int PageSize
    {
        get => _pageSize;
        set => _pageSize = value switch
        {
            < 1 => DefaultPageSize,
            > MaxPageSize => MaxPageSize,
            _ => value
        };
    }

    public string? Search { get; set; }

    public string? SortBy { get; set; }

    public string SortDirection { get; set; } = "desc";

    #endregion
}
