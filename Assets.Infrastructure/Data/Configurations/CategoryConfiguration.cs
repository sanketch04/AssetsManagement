using Assets.Common.Constants;
using Assets.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Assets.Infrastructure.Data.Configurations;

/// <summary>
/// Fluent API configuration for <see cref="Category"/>.
/// </summary>
public sealed class CategoryConfiguration : IEntityTypeConfiguration<Category>
{
    #region Public Methods

    /// <inheritdoc />
    public void Configure(EntityTypeBuilder<Category> builder)
    {
        builder.ToTable(DbSchemaConstants.CategoriesTable);

        builder.HasKey(c => c.Id);

        builder.Property(c => c.Name)
            .IsRequired()
            .HasMaxLength(DbSchemaConstants.NameMaxLength);

        builder.Property(c => c.Code)
            .IsRequired()
            .HasMaxLength(DbSchemaConstants.CategoryCodeMaxLength);

        builder.Property(c => c.Description)
            .HasMaxLength(DbSchemaConstants.DescriptionMaxLength);

        builder.Property(c => c.RequiresSerialNumber)
            .IsRequired();

        builder.Property(c => c.FieldTemplateJson)
            .IsRequired()
            .HasDefaultValue(JsonDefaults.EmptyArray);

        builder.Property(c => c.IsActive)
            .IsRequired()
            .HasDefaultValue(true);

        builder.Property(c => c.IsDeleted)
            .IsRequired()
            .HasDefaultValue(false);

        builder.HasIndex(c => c.Name)
            .IsUnique()
            .HasFilter(DbSchemaConstants.NotDeletedFilter);

        builder.HasIndex(c => c.Code)
            .IsUnique()
            .HasFilter(DbSchemaConstants.NotDeletedFilter);

        builder.HasQueryFilter(c => !c.IsDeleted);
    }

    #endregion
}
