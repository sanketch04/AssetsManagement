namespace Assets.Domain.Dtos.Dashboard;

/// <summary>
/// Recent asset assignment summary item for the dashboard.
/// </summary>
public sealed class RecentAssignmentSummaryDto
{
    #region Properties

    public int AssignmentId { get; set; }

    public int AssetId { get; set; }

    public string AssetTag { get; set; } = string.Empty;

    public string AssetName { get; set; } = string.Empty;

    public string EmployeeName { get; set; } = string.Empty;

    public string Department { get; set; } = string.Empty;

    public DateTime AssignedOn { get; set; }

    #endregion
}
