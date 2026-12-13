namespace Assets.Domain.Dtos.Employees;

/// <summary>
/// Lightweight employee projection returned by autocomplete search.
/// </summary>
public sealed class EmployeeLookupDto
{
    #region Properties

    public int Id { get; set; }

    public string EmployeeCode { get; set; } = string.Empty;

    public string FullName { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string Department { get; set; } = string.Empty;

    public string Designation { get; set; } = string.Empty;

    #endregion
}
