namespace Assets.Domain.Dtos.Employees;

/// <summary>
/// Employee profile alongside currently held and past assigned assets.
/// </summary>
public sealed class EmployeeAssetOverviewDto
{
    #region Properties

    public EmployeeDto Employee { get; set; } = new();

    public IReadOnlyList<EmployeeAssetItemDto> CurrentlyHeld { get; set; } = [];

    public IReadOnlyList<EmployeeAssetItemDto> PastAssets { get; set; } = [];

    #endregion
}
