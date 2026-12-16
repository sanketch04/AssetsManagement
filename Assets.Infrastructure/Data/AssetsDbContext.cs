using Assets.Common.Constants;
using Assets.Common.Helpers;
using Assets.Domain.Entities;
using Assets.Domain.Interfaces.Services;
using Microsoft.EntityFrameworkCore;

namespace Assets.Infrastructure.Data;

public sealed class AssetsDbContext : DbContext
{
    #region Fields

    private readonly IClock _clock;
    private readonly ICurrentUserService _currentUserService;

    #endregion

    #region Constructor

    public AssetsDbContext(
        DbContextOptions<AssetsDbContext> options,
        IClock clock,
        ICurrentUserService currentUserService)
        : base(options)
    {
        _clock = clock;
        _currentUserService = currentUserService;
    }

    #endregion

    #region Properties

    public DbSet<User> Users => Set<User>();

    public DbSet<Employee> Employees => Set<Employee>();

    public DbSet<Client> Clients => Set<Client>();

    public DbSet<Category> Categories => Set<Category>();

    public DbSet<Asset> Assets => Set<Asset>();

    public DbSet<AssetAssignment> AssetAssignments => Set<AssetAssignment>();

    public DbSet<AssetHistory> AssetHistories => Set<AssetHistory>();

    #endregion

    #region Public Methods

    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        ApplyAuditAndImmutabilityRules();
        return base.SaveChanges(acceptAllChangesOnSuccess);
    }

    public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
    {
        ApplyAuditAndImmutabilityRules();
        return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
    }

    #endregion

    #region Private Methods

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        #region User

        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("Users");
            entity.HasKey(u => u.Id);
            entity.Property(u => u.FullName).IsRequired().HasMaxLength(150);
            entity.Property(u => u.Email).IsRequired().HasMaxLength(200);
            entity.Property(u => u.PasswordHash).IsRequired().HasMaxLength(500);
            entity.Property(u => u.Role).IsRequired().HasConversion<string>().HasMaxLength(32);
            entity.Property(u => u.IsActive).IsRequired().HasDefaultValue(true);
            entity.Property(u => u.IsDeleted).IsRequired().HasDefaultValue(false);
        });

        #endregion

        #region Employee

        modelBuilder.Entity<Employee>(entity =>
        {
            entity.ToTable("Employees");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.EmployeeCode).IsRequired().HasMaxLength(50);
            entity.Property(e => e.FullName).IsRequired().HasMaxLength(150);
            entity.Property(e => e.Email).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Phone).HasMaxLength(30);
            entity.Property(e => e.Department).IsRequired().HasMaxLength(150);
            entity.Property(e => e.Designation).IsRequired().HasMaxLength(150);
            entity.Property(e => e.IsActive).IsRequired().HasDefaultValue(true);
            entity.Property(e => e.IsDeleted).IsRequired().HasDefaultValue(false);
        });

        #endregion

        #region Client

        modelBuilder.Entity<Client>(entity =>
        {
            entity.ToTable("Clients");
            entity.HasKey(c => c.Id);
            entity.Property(c => c.Code).IsRequired().HasMaxLength(50);
            entity.Property(c => c.Name).IsRequired().HasMaxLength(150);
            entity.Property(c => c.ContactPersonName).IsRequired().HasMaxLength(150);
            entity.Property(c => c.ContactEmail).IsRequired().HasMaxLength(200);
            entity.Property(c => c.ContactPhone).IsRequired().HasMaxLength(30);
            entity.Property(c => c.Address).HasMaxLength(500);
            entity.Property(c => c.Notes).HasMaxLength(1000);
            entity.Property(c => c.IsActive).IsRequired().HasDefaultValue(true);
            entity.Property(c => c.IsDeleted).IsRequired().HasDefaultValue(false);
        });

        #endregion

        #region Category

        modelBuilder.Entity<Category>(entity =>
        {
            entity.ToTable("Categories");
            entity.HasKey(c => c.Id);
            entity.Property(c => c.Name).IsRequired().HasMaxLength(150);
            entity.Property(c => c.Code).IsRequired().HasMaxLength(20);
            entity.Property(c => c.Description).HasMaxLength(500);
            entity.Property(c => c.RequiresSerialNumber).IsRequired();
            entity.Property(c => c.FieldTemplateJson).IsRequired().HasDefaultValue("[]");
            entity.Property(c => c.IsActive).IsRequired().HasDefaultValue(true);
            entity.Property(c => c.IsDeleted).IsRequired().HasDefaultValue(false);
        });

        #endregion

        #region Asset

        modelBuilder.Entity<Asset>(entity =>
        {
            entity.ToTable("Assets");
            entity.HasKey(a => a.Id);
            entity.Property(a => a.AssetTag).IsRequired().HasMaxLength(50);
            entity.Property(a => a.SerialNumber).HasMaxLength(100);
            entity.Property(a => a.Name).IsRequired().HasMaxLength(150);
            entity.Property(a => a.Brand).IsRequired().HasMaxLength(100);
            entity.Property(a => a.Model).IsRequired().HasMaxLength(100);
            entity.Property(a => a.PurchaseDate).IsRequired();
            entity.Property(a => a.Cost).IsRequired().HasPrecision(18, 2);
            entity.Property(a => a.Location).IsRequired().HasMaxLength(150);
            entity.Property(a => a.Status).IsRequired().HasConversion<string>().HasMaxLength(32);
            entity.Property(a => a.CurrentCondition).IsRequired().HasConversion<string>().HasMaxLength(32);
            entity.Property(a => a.SpecsJson).IsRequired().HasDefaultValue("{}");
            entity.Property(a => a.Notes).HasMaxLength(1000);
            entity.Property(a => a.ImagePath).HasMaxLength(500);
            entity.Property(a => a.RowVersion).IsRowVersion();
            entity.Property(a => a.IsDeleted).IsRequired().HasDefaultValue(false);
            entity.Ignore(a => a.IsClientAsset);
        });

        #endregion

        #region AssetAssignment

        modelBuilder.Entity<AssetAssignment>(entity =>
        {
            entity.ToTable("AssetAssignments");
            entity.HasKey(a => a.Id);
            entity.Property(a => a.AssignedOn).IsRequired();
            entity.Property(a => a.ConditionAtIssue).IsRequired().HasConversion<string>().HasMaxLength(32);
            entity.Property(a => a.IssueRemarks).HasMaxLength(1000);
            entity.Property(a => a.ConditionAtReturn).HasConversion<string>().HasMaxLength(32);
            entity.Property(a => a.HasDamage).IsRequired().HasDefaultValue(false);
            entity.Property(a => a.DamageNotes).HasMaxLength(1000);
            entity.Property(a => a.ReturnRemarks).HasMaxLength(1000);
            entity.Property(a => a.IsDeleted).IsRequired().HasDefaultValue(false);
            entity.Ignore(a => a.IsActive);
        });

        #endregion

        #region AssetHistory

        modelBuilder.Entity<AssetHistory>(entity =>
        {
            entity.ToTable("AssetHistories");
            entity.HasKey(h => h.Id);
            entity.Property(h => h.EventType).IsRequired().HasConversion<string>().HasMaxLength(32);
            entity.Property(h => h.Description).IsRequired().HasMaxLength(500);
            entity.Property(h => h.EventOn).IsRequired();
        });

        #endregion

        modelBuilder.ConfigureRelationshipsAndIndexes();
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
