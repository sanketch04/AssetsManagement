namespace Assets.Domain.Dtos.Employees;

public sealed class CreateEmployeeDto
{
    #region Properties

    public string FullName { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string? Phone { get; set; }

    public string Department { get; set; } = string.Empty;

    public string Designation { get; set; } = string.Empty;

    #endregion
}
