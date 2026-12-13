namespace Assets.Domain.Dtos.Dashboard;

/// <summary>
/// Department usage count for active asset assignments.
/// </summary>
public sealed class DepartmentUsageDto
{
    #region Properties

    public string Department { get; set; } = string.Empty;

    public int AssetsInUseCount { get; set; }

    #endregion
}
