using Assets.Common.Responses;
using Assets.Domain.Dtos.Employees;

namespace Assets.Domain.Interfaces.Services;

public interface IEmployeeService
{
    #region Public Methods

    /// <summary>Returns a paginated list of employees.</summary>
    Task<PagedResult<EmployeeDto>> GetPagedAsync(
        PagedRequest request,
        string? department,
        bool? isActive,
        CancellationToken cancellationToken = default);

    /// <summary>Returns top active employees matching a search query for autocomplete.</summary>
    Task<IReadOnlyList<EmployeeLookupDto>> SearchActiveAsync(string query, CancellationToken cancellationToken = default);

    /// <summary>Returns all active employees ordered by full name for dropdown selection.</summary>
    Task<IReadOnlyList<EmployeeLookupDto>> GetActiveDropdownAsync(CancellationToken cancellationToken = default);

    /// <summary>Retrieves a single employee by ID.</summary>
    Task<EmployeeDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>Retrieves currently held and past assets for an employee.</summary>
    Task<EmployeeAssetOverviewDto> GetEmployeeAssetsAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>Creates a new employee record with an auto-generated code.</summary>
    Task<EmployeeDto> CreateAsync(CreateEmployeeDto request, CancellationToken cancellationToken = default);

    /// <summary>Updates an existing employee record.</summary>
    Task<EmployeeDto> UpdateAsync(int id, UpdateEmployeeDto request, CancellationToken cancellationToken = default);

    /// <summary>Deactivates an employee if they hold no active assets.</summary>
    Task DeactivateAsync(int id, CancellationToken cancellationToken = default);

    #endregion
}
