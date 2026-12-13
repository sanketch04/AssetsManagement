namespace Assets.Domain.Dtos.Employees;

/// <summary>
/// Read representation of a company employee.
/// </summary>
public sealed class EmployeeDto
{
    #region Properties

    public int Id { get; set; }

    public string EmployeeCode { get; set; } = string.Empty;

    public string FullName { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string? Phone { get; set; }

    public string Department { get; set; } = string.Empty;

    public string Designation { get; set; } = string.Empty;

    public bool IsActive { get; set; }

    public int ActiveAssetsCount { get; set; }

    public DateTime CreatedOn { get; set; }

    #endregion
}
