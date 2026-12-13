using Assets.Common.Constants;
using Assets.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Assets.Infrastructure.Data.Configurations;

/// <summary>
/// Fluent API configuration for <see cref="Employee"/>.
/// </summary>
public sealed class EmployeeConfiguration : IEntityTypeConfiguration<Employee>
{
    #region Public Methods

    /// <inheritdoc />
    public void Configure(EntityTypeBuilder<Employee> builder)
    {
        builder.ToTable(DbSchemaConstants.EmployeesTable);

        builder.HasKey(e => e.Id);

        builder.Property(e => e.EmployeeCode)
            .IsRequired()
            .HasMaxLength(DbSchemaConstants.CodeMaxLength);

        builder.Property(e => e.FullName)
            .IsRequired()
            .HasMaxLength(DbSchemaConstants.NameMaxLength);

        builder.Property(e => e.Email)
            .IsRequired()
            .HasMaxLength(DbSchemaConstants.EmailMaxLength);

        builder.Property(e => e.Phone)
            .HasMaxLength(DbSchemaConstants.PhoneMaxLength);

        builder.Property(e => e.Department)
            .IsRequired()
            .HasMaxLength(DbSchemaConstants.NameMaxLength);

        builder.Property(e => e.Designation)
            .IsRequired()
            .HasMaxLength(DbSchemaConstants.NameMaxLength);

        builder.Property(e => e.IsActive)
            .IsRequired()
            .HasDefaultValue(true);

        builder.Property(e => e.IsDeleted)
            .IsRequired()
            .HasDefaultValue(false);

        builder.HasIndex(e => e.EmployeeCode)
            .IsUnique()
            .HasFilter(DbSchemaConstants.NotDeletedFilter);

        builder.HasIndex(e => e.Email)
            .IsUnique()
            .HasFilter(DbSchemaConstants.NotDeletedFilter);

        builder.HasQueryFilter(e => !e.IsDeleted);
    }

    #endregion
}
