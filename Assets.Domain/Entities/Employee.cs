namespace Assets.Domain.Entities;

public class Employee : BaseEntity
{
    #region Properties

    public string EmployeeCode { get; set; } = string.Empty;

    public string FullName { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string? Phone { get; set; }

    public string Department { get; set; } = string.Empty;

    public string Designation { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;

    public ICollection<AssetAssignment> Assignments { get; set; } = new List<AssetAssignment>();

    #endregion
}
