using Assets.Common.Constants;
using Assets.Common.Helpers;
using Assets.Domain.Entities;
using Assets.Domain.Interfaces.Services;
using Microsoft.EntityFrameworkCore;

namespace Assets.Infrastructure.Data;

/// <summary>
/// Entity Framework Core database context for the Asset Management System.
/// </summary>
public sealed class AssetsDbContext : DbContext
{
    #region Fields

    private readonly IClock _clock;
    private readonly ICurrentUserService _currentUserService;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="AssetsDbContext"/>.
    /// </summary>
    public AssetsDbContext(DbContextOptions<AssetsDbContext> options,IClock clock,ICurrentUserService currentUserService)
        : base(options)
    {
        _clock = clock;
        _currentUserService = currentUserService;
    }

    #endregion

    #region Properties

    public DbSet<User> Users => Set<User>();

    public DbSet<Employee> Employees => Set<Employee>();

    public DbSet<Category> Categories => Set<Category>();

    public DbSet<Asset> Assets => Set<Asset>();

    public DbSet<AssetAssignment> AssetAssignments => Set<AssetAssignment>();

    public DbSet<AssetHistory> AssetHistories => Set<AssetHistory>();

    #endregion

    #region Public Methods

    /// <inheritdoc />
    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        ApplyAuditAndImmutabilityRules();
        return base.SaveChanges(acceptAllChangesOnSuccess);
    }

    /// <inheritdoc />
    public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
    {
        ApplyAuditAndImmutabilityRules();
        return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
    }

    #endregion

    #region Private Methods

    /// <inheritdoc />
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AssetsDbContext).Assembly);
    }

    private void ApplyAuditAndImmutabilityRules()
    {
        var hasImmutableViolation = ChangeTracker
            .Entries<AssetHistory>()
            .Any(e => e.State is EntityState.Modified or EntityState.Deleted);

        if (hasImmutableViolation)
        {
            throw new InvalidOperationException(AppMessages.HistoryEntriesAreImmutable);
        }

        var utcNow = _clock.UtcNow;
        var currentUserId = _currentUserService.UserId;

        foreach (var entry in ChangeTracker.Entries<BaseEntity>())
        {
            switch (entry.State)
            {
                case EntityState.Added:
                    if (entry.Entity.CreatedOn == default)
                    {
                        entry.Entity.CreatedOn = utcNow;
                    }

                    entry.Entity.CreatedByUserId ??= currentUserId;
                    break;

                case EntityState.Modified:
                    entry.Entity.ModifiedOn = utcNow;
                    entry.Entity.ModifiedByUserId = currentUserId;
                    break;
            }
        }
    }

    #endregion
}
