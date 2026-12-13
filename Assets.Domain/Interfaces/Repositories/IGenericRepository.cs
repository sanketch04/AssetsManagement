using System.Linq.Expressions;
using Assets.Domain.Entities;

namespace Assets.Domain.Interfaces.Repositories;

/// <summary>
/// Generic data-access contract for soft-deletable domain entities.
/// </summary>
/// <typeparam name="T">Entity type inheriting from <see cref="BaseEntity"/>.</typeparam>
public interface IGenericRepository<T> where T : BaseEntity
{
    #region Public Methods

    /// <summary>
    /// Retrieves an entity by primary key without change tracking.
    /// </summary>
    Task<T?> GetByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>
    /// Retrieves an entity by primary key with EF Core change tracking enabled for updates.
    /// </summary>
    Task<T?> GetByIdForUpdateAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>
    /// Checks whether any entity satisfies the given predicate.
    /// </summary>
    Task<bool> ExistsAsync(Expression<Func<T, bool>> predicate, CancellationToken cancellationToken = default);

    /// <summary>
    /// Adds a new entity to the context.
    /// </summary>
    Task AddAsync(T entity, CancellationToken cancellationToken = default);

    /// <summary>
    /// Marks an existing entity as modified.
    /// </summary>
    void Update(T entity);

    /// <summary>
    /// Soft-deletes an entity by setting its deletion flag.
    /// </summary>
    void SoftDelete(T entity);

    #endregion
}
