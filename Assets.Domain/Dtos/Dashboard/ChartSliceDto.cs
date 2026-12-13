namespace Assets.Domain.Dtos.Dashboard;

/// <summary>
/// Generic label-count pair for dashboard charts.
/// </summary>
public sealed class ChartSliceDto
{
    #region Properties

    public string Label { get; set; } = string.Empty;

    public int Count { get; set; }

    #endregion
}
