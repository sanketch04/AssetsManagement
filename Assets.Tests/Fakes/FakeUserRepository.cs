using System.Linq.Expressions;
using Assets.Common.Responses;
using Assets.Domain.Entities;
using Assets.Domain.Enums;
using Assets.Domain.Interfaces.Repositories;

namespace Assets.Tests.Fakes;

/// <summary>
/// Minimal in-memory user repository test double.
/// </summary>
internal sealed class FakeUserRepository : IUserRepository
{
    #region Properties

    public List<User> Items { get; } = [];

    #endregion

    #region Public Methods

    public Task<User?> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        Task.FromResult(Items.FirstOrDefault(u => u.Id == id && !u.IsDeleted));

    public Task<User?> GetByIdForUpdateAsync(int id, CancellationToken cancellationToken = default) =>
        GetByIdAsync(id, cancellationToken);

    public Task<bool> ExistsAsync(Expression<Func<User, bool>> predicate, CancellationToken cancellationToken = default) =>
        Task.FromResult(Items.AsQueryable().Where(u => !u.IsDeleted).Any(predicate));

    public Task AddAsync(User entity, CancellationToken cancellationToken = default)
    {
        if (entity.Id == 0)
        {
            entity.Id = Items.Count == 0 ? 1 : Items.Max(u => u.Id) + 1;
        }

        Items.Add(entity);
        return Task.CompletedTask;
    }

    public void Update(User entity)
    {
    }

    public void SoftDelete(User entity) => entity.IsDeleted = true;

    public Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken = default) =>
        Task.FromResult(Items.FirstOrDefault(u => !u.IsDeleted && string.Equals(u.Email, email.Trim(), StringComparison.OrdinalIgnoreCase)));

    public Task<User?> GetByEmailForUpdateAsync(string email, CancellationToken cancellationToken = default) =>
        GetByEmailAsync(email, cancellationToken);

    public Task<PagedResult<User>> GetPagedAsync(PagedRequest request, CancellationToken cancellationToken = default) =>
        Task.FromResult(new PagedResult<User>(Items.Where(u => !u.IsDeleted).ToList(), Items.Count, request.Page, request.PageSize));

    public Task<int> CountActiveSuperAdminsAsync(CancellationToken cancellationToken = default) =>
        Task.FromResult(Items.Count(u => !u.IsDeleted && u.Role == UserRole.SuperAdmin && u.IsActive));

    #endregion
}
