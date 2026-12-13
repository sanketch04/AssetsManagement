using System.Linq.Expressions;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Employees;
using Assets.Domain.Entities;
using Assets.Domain.Interfaces.Repositories;

namespace Assets.Tests.Fakes;

/// <summary>
/// Minimal in-memory employee repository test double.
/// </summary>
internal sealed class FakeEmployeeRepository : IEmployeeRepository
{
    #region Properties

    public List<Employee> Items { get; } = [];

    #endregion

    #region Public Methods

    public Task<Employee?> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        Task.FromResult(Items.FirstOrDefault(e => e.Id == id && !e.IsDeleted));

    public Task<Employee?> GetByIdForUpdateAsync(int id, CancellationToken cancellationToken = default) =>
        GetByIdAsync(id, cancellationToken);

    public Task<bool> ExistsAsync(Expression<Func<Employee, bool>> predicate, CancellationToken cancellationToken = default) =>
        Task.FromResult(Items.AsQueryable().Where(e => !e.IsDeleted).Any(predicate));

    public Task AddAsync(Employee entity, CancellationToken cancellationToken = default)
    {
        Items.Add(entity);
        return Task.CompletedTask;
    }

    public void Update(Employee entity)
    {
    }

    public void SoftDelete(Employee entity) => entity.IsDeleted = true;

    public Task<PagedResult<EmployeeDto>> GetPagedAsync(PagedRequest request, string? department, bool? isActive, CancellationToken cancellationToken = default) =>
        throw new NotSupportedException();

    public Task<IReadOnlyList<EmployeeLookupDto>> SearchActiveAsync(string query, int limit, CancellationToken cancellationToken = default) =>
        throw new NotSupportedException();

    public Task<bool> EmployeeCodeExistsAsync(string employeeCode, int? excludeId = null, CancellationToken cancellationToken = default) =>
        Task.FromResult(false);

    public Task<bool> EmailExistsAsync(string email, int? excludeId = null, CancellationToken cancellationToken = default) =>
        Task.FromResult(false);

    public Task<bool> HasActiveAssignmentsAsync(int employeeId, CancellationToken cancellationToken = default) =>
        Task.FromResult(false);

    public Task<int> GetActiveAssignmentsCountAsync(int employeeId, CancellationToken cancellationToken = default) =>
        Task.FromResult(0);

    #endregion
}
