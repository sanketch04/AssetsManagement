using Assets.Common.Constants;
using Assets.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Assets.Infrastructure.Data.Configurations;

/// <summary>
/// Fluent API configuration for <see cref="AssetHistory"/>.
/// </summary>
public sealed class AssetHistoryConfiguration : IEntityTypeConfiguration<AssetHistory>
{
    #region Public Methods

    /// <inheritdoc />
    public void Configure(EntityTypeBuilder<AssetHistory> builder)
    {
        builder.ToTable(DbSchemaConstants.AssetHistoriesTable);

        builder.HasKey(h => h.Id);

        builder.Property(h => h.EventType)
            .IsRequired()
            .HasConversion<string>()
            .HasMaxLength(DbSchemaConstants.EnumMaxLength);

        builder.Property(h => h.Description)
            .IsRequired()
            .HasMaxLength(DbSchemaConstants.HistoryDescriptionMaxLength);

        builder.Property(h => h.EventOn)
            .IsRequired();

        builder.HasOne(h => h.Asset)
            .WithMany(a => a.HistoryEntries)
            .HasForeignKey(h => h.AssetId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(h => h.Employee)
            .WithMany()
            .HasForeignKey(h => h.EmployeeId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(h => h.Assignment)
            .WithMany()
            .HasForeignKey(h => h.AssignmentId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(h => h.PerformedByUser)
            .WithMany()
            .HasForeignKey(h => h.PerformedByUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(h => new { h.AssetId, h.EventOn })
            .IsDescending(false, true);

        builder.HasQueryFilter(h => !h.Asset.IsDeleted);
    }

    #endregion
}
