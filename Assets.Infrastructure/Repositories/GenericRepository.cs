using System.Linq.Expressions;
using Assets.Domain.Entities;
using Assets.Domain.Interfaces.Repositories;
using Assets.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Assets.Infrastructure.Repositories;

/// <summary>
/// Generic EF Core repository supporting soft-deletable entities.
/// </summary>
/// <typeparam name="T">Entity type inheriting from <see cref="BaseEntity"/>.</typeparam>
public class GenericRepository<T> : IGenericRepository<T> where T : BaseEntity
{
    #region Fields

    protected readonly AssetsDbContext DbContext;
    protected readonly DbSet<T> DbSet;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="GenericRepository{T}"/>.
    /// </summary>
    public GenericRepository(AssetsDbContext dbContext)
    {
        DbContext = dbContext;
        DbSet = dbContext.Set<T>();
    }

    #endregion

    #region Public Methods

    /// <inheritdoc />
    public virtual Task<T?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        return DbSet.AsNoTracking().FirstOrDefaultAsync(e => e.Id == id, cancellationToken);
    }

    /// <inheritdoc />
    public virtual Task<T?> GetByIdForUpdateAsync(int id, CancellationToken cancellationToken = default)
    {
        return DbSet.FirstOrDefaultAsync(e => e.Id == id, cancellationToken);
    }

    /// <inheritdoc />
    public virtual Task<bool> ExistsAsync(Expression<Func<T, bool>> predicate, CancellationToken cancellationToken = default)
    {
        return DbSet.AsNoTracking().AnyAsync(predicate, cancellationToken);
    }

    /// <inheritdoc />
    public virtual async Task AddAsync(T entity, CancellationToken cancellationToken = default)
    {
        await DbSet.AddAsync(entity, cancellationToken);
    }

    /// <inheritdoc />
    public virtual void Update(T entity)
    {
        DbSet.Update(entity);
    }

    /// <inheritdoc />
    public virtual void SoftDelete(T entity)
    {
        entity.IsDeleted = true;
        DbSet.Update(entity);
    }

    #endregion
}
