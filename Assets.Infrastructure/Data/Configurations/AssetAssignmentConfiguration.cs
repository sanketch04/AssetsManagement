using Assets.Common.Constants;
using Assets.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Assets.Infrastructure.Data.Configurations;

/// <summary>
/// Fluent API configuration for <see cref="AssetAssignment"/>.
/// </summary>
public sealed class AssetAssignmentConfiguration : IEntityTypeConfiguration<AssetAssignment>
{
    #region Public Methods

    /// <inheritdoc />
    public void Configure(EntityTypeBuilder<AssetAssignment> builder)
    {
        builder.ToTable(DbSchemaConstants.AssetAssignmentsTable);

        builder.HasKey(a => a.Id);

        builder.Property(a => a.AssignedOn)
            .IsRequired();

        builder.Property(a => a.ConditionAtIssue)
            .IsRequired()
            .HasConversion<string>()
            .HasMaxLength(DbSchemaConstants.EnumMaxLength);

        builder.Property(a => a.IssueRemarks)
            .HasMaxLength(DbSchemaConstants.NotesMaxLength);

        builder.Property(a => a.ConditionAtReturn)
            .HasConversion<string>()
            .HasMaxLength(DbSchemaConstants.EnumMaxLength);

        builder.Property(a => a.HasDamage)
            .IsRequired()
            .HasDefaultValue(false);

        builder.Property(a => a.DamageNotes)
            .HasMaxLength(DbSchemaConstants.NotesMaxLength);

        builder.Property(a => a.ReturnRemarks)
            .HasMaxLength(DbSchemaConstants.NotesMaxLength);

        builder.Property(a => a.IsDeleted)
            .IsRequired()
            .HasDefaultValue(false);

        builder.Ignore(a => a.IsActive);

        builder.HasOne(a => a.Asset)
            .WithMany(asset => asset.Assignments)
            .HasForeignKey(a => a.AssetId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(a => a.Employee)
            .WithMany(emp => emp.Assignments)
            .HasForeignKey(a => a.EmployeeId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(a => a.AssignedByUser)
            .WithMany()
            .HasForeignKey(a => a.AssignedByUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(a => a.CollectedByUser)
            .WithMany()
            .HasForeignKey(a => a.CollectedByUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(a => new { a.AssetId, a.ReturnedOn });

        // Enforces at the database level that an asset can have at most one active assignment.
        builder.HasIndex(a => a.AssetId)
            .IsUnique()
            .HasFilter(DbSchemaConstants.ActiveAssignmentPerAssetFilter);

        builder.HasQueryFilter(a => !a.IsDeleted);
    }

    #endregion
}
