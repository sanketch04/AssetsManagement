using Assets.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Assets.Infrastructure.Data;

internal static class AssetsModelRelationships
{
    #region Public Methods

    public static void ConfigureRelationshipsAndIndexes(this ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(u => u.Email).IsUnique().HasFilter("[IsDeleted] = 0");
            entity.HasQueryFilter(u => !u.IsDeleted);
        });

        modelBuilder.Entity<Employee>(entity =>
        {
            entity.HasIndex(e => e.EmployeeCode).IsUnique().HasFilter("[IsDeleted] = 0");
            entity.HasIndex(e => e.Email).IsUnique().HasFilter("[IsDeleted] = 0");
            entity.HasQueryFilter(e => !e.IsDeleted);
        });

        modelBuilder.Entity<Client>(entity =>
        {
            entity.HasIndex(c => c.Code).IsUnique().HasFilter("[IsDeleted] = 0");
            entity.HasIndex(c => c.Name).IsUnique().HasFilter("[IsDeleted] = 0");
            entity.HasQueryFilter(c => !c.IsDeleted);
        });

        modelBuilder.Entity<Category>(entity =>
        {
            entity.HasIndex(c => c.Name).IsUnique().HasFilter("[IsDeleted] = 0");
            entity.HasIndex(c => c.Code).IsUnique().HasFilter("[IsDeleted] = 0");
            entity.HasQueryFilter(c => !c.IsDeleted);
        });

        modelBuilder.Entity<Asset>(entity =>
        {
            entity.HasOne(a => a.Category)
                .WithMany(c => c.Assets)
                .HasForeignKey(a => a.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(a => a.Client)
                .WithMany(c => c.Assets)
                .HasForeignKey(a => a.ClientId)
                .IsRequired(false)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasIndex(a => a.AssetTag).IsUnique();
            entity.HasIndex(a => a.SerialNumber).IsUnique().HasFilter("[SerialNumber] IS NOT NULL AND [IsDeleted] = 0");
            entity.HasIndex(a => a.ClientId);
            entity.HasIndex(a => new { a.Status, a.CategoryId });
            entity.HasQueryFilter(a => !a.IsDeleted);
        });

        modelBuilder.Entity<AssetAssignment>(entity =>
        {
            entity.HasOne(a => a.Asset)
                .WithMany(asset => asset.Assignments)
                .HasForeignKey(a => a.AssetId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(a => a.Employee)
                .WithMany(emp => emp.Assignments)
                .HasForeignKey(a => a.EmployeeId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(a => a.AssignedByUser)
                .WithMany()
                .HasForeignKey(a => a.AssignedByUserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(a => a.CollectedByUser)
                .WithMany()
                .HasForeignKey(a => a.CollectedByUserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasIndex(a => new { a.AssetId, a.ReturnedOn });

            // Enforces at the database level that an asset can have at most one active assignment.
            entity.HasIndex(a => a.AssetId).IsUnique().HasFilter("[ReturnedOn] IS NULL AND [IsDeleted] = 0");
            entity.HasQueryFilter(a => !a.IsDeleted);
        });

        modelBuilder.Entity<AssetHistory>(entity =>
        {
            entity.HasOne(h => h.Asset)
                .WithMany(a => a.HistoryEntries)
                .HasForeignKey(h => h.AssetId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(h => h.Employee)
                .WithMany()
                .HasForeignKey(h => h.EmployeeId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(h => h.Assignment)
                .WithMany()
                .HasForeignKey(h => h.AssignmentId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(h => h.PerformedByUser)
                .WithMany()
                .HasForeignKey(h => h.PerformedByUserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasIndex(h => new { h.AssetId, h.EventOn }).IsDescending(false, true);
            entity.HasQueryFilter(h => !h.Asset.IsDeleted);
        });
    }

    #endregion
}
