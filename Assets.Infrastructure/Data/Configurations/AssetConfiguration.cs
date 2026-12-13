using Assets.Common.Constants;
using Assets.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Assets.Infrastructure.Data.Configurations;

/// <summary>
/// Fluent API configuration for <see cref="Asset"/>.
/// </summary>
public sealed class AssetConfiguration : IEntityTypeConfiguration<Asset>
{
    #region Public Methods

    /// <inheritdoc />
    public void Configure(EntityTypeBuilder<Asset> builder)
    {
        builder.ToTable(DbSchemaConstants.AssetsTable);

        builder.HasKey(a => a.Id);

        builder.Property(a => a.AssetTag)
            .IsRequired()
            .HasMaxLength(DbSchemaConstants.AssetTagMaxLength);

        builder.Property(a => a.SerialNumber)
            .HasMaxLength(DbSchemaConstants.SerialNumberMaxLength);

        builder.Property(a => a.Name)
            .IsRequired()
            .HasMaxLength(DbSchemaConstants.NameMaxLength);

        builder.Property(a => a.Brand)
            .IsRequired()
            .HasMaxLength(DbSchemaConstants.BrandModelMaxLength);

        builder.Property(a => a.Model)
            .IsRequired()
            .HasMaxLength(DbSchemaConstants.BrandModelMaxLength);

        builder.Property(a => a.PurchaseDate)
            .IsRequired();

        builder.Property(a => a.Cost)
            .IsRequired()
            .HasPrecision(DbSchemaConstants.CostPrecision, DbSchemaConstants.CostScale);

        builder.Property(a => a.Location)
            .IsRequired()
            .HasMaxLength(DbSchemaConstants.LocationMaxLength);

        builder.Property(a => a.Status)
            .IsRequired()
            .HasConversion<string>()
            .HasMaxLength(DbSchemaConstants.EnumMaxLength);

        builder.Property(a => a.CurrentCondition)
            .IsRequired()
            .HasConversion<string>()
            .HasMaxLength(DbSchemaConstants.EnumMaxLength);

        builder.Property(a => a.SpecsJson)
            .IsRequired()
            .HasDefaultValue(JsonDefaults.EmptyObject);

        builder.Property(a => a.Notes)
            .HasMaxLength(DbSchemaConstants.NotesMaxLength);

        builder.Property(a => a.RowVersion)
            .IsRowVersion();

        builder.Property(a => a.IsDeleted)
            .IsRequired()
            .HasDefaultValue(false);

        builder.HasOne(a => a.Category)
            .WithMany(c => c.Assets)
            .HasForeignKey(a => a.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(a => a.AssetTag)
            .IsUnique();

        builder.HasIndex(a => a.SerialNumber)
            .IsUnique()
            .HasFilter(DbSchemaConstants.ActiveSerialNumberFilter);

        builder.HasIndex(a => new { a.Status, a.CategoryId });

        builder.HasQueryFilter(a => !a.IsDeleted);
    }

    #endregion
}
