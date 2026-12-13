namespace Assets.Domain.Dtos.Employees;

/// <summary>
/// Request payload for updating an existing employee.
/// </summary>
public sealed class UpdateEmployeeDto
{
    #region Properties

    public string EmployeeCode { get; set; } = string.Empty;

    public string FullName { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string? Phone { get; set; }

    public string Department { get; set; } = string.Empty;

    public string Designation { get; set; } = string.Empty;

    public bool IsActive { get; set; }

    #endregion
}
