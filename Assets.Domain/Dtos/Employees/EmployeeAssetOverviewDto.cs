namespace Assets.Domain.Dtos.Employees;

public sealed class EmployeeAssetOverviewDto
{
    #region Properties

    public EmployeeDto Employee { get; set; } = new();

    public decimal TotalCurrentAssetsCost { get; set; }

    public IReadOnlyList<EmployeeAssetItemDto> CurrentlyHeld { get; set; } = [];

    public IReadOnlyList<EmployeeAssetItemDto> PastAssets { get; set; } = [];

    #endregion
}
