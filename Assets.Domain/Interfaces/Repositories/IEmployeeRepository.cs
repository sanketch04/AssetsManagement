using Assets.Common.Responses;
using Assets.Domain.Dtos.Employees;
using Assets.Domain.Entities;

namespace Assets.Domain.Interfaces.Repositories;

/// <summary>
/// Data-access contract for company employees.
/// </summary>
public interface IEmployeeRepository : IGenericRepository<Employee>
{
    #region Public Methods

    /// <summary>
    /// Returns a paginated, searchable list of employees projected with active asset counts.
    /// </summary>
    Task<PagedResult<EmployeeDto>> GetPagedAsync(
        PagedRequest request,
        string? department,
        bool? isActive,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// Returns top active employees matching the search query for autocomplete inputs.
    /// </summary>
    Task<IReadOnlyList<EmployeeLookupDto>> SearchActiveAsync(string query, int limit, CancellationToken cancellationToken = default);

    /// <summary>
    /// Checks whether an employee code already exists (optionally excluding an employee ID).
    /// </summary>
    Task<bool> EmployeeCodeExistsAsync(string employeeCode, int? excludeId = null, CancellationToken cancellationToken = default);

    /// <summary>
    /// Checks whether an employee email already exists (optionally excluding an employee ID).
    /// </summary>
    Task<bool> EmailExistsAsync(string email, int? excludeId = null, CancellationToken cancellationToken = default);

    /// <summary>
    /// Checks whether an employee currently holds any active (unreturned) asset assignments.
    /// </summary>
    Task<bool> HasActiveAssignmentsAsync(int employeeId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Counts active asset assignments held by a specific employee.
    /// </summary>
    Task<int> GetActiveAssignmentsCountAsync(int employeeId, CancellationToken cancellationToken = default);

    #endregion
}
