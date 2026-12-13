using Assets.Common.Constants;
using Assets.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Assets.Infrastructure.Data.Configurations;

/// <summary>
/// Fluent API configuration for <see cref="User"/>.
/// </summary>
public sealed class UserConfiguration : IEntityTypeConfiguration<User>
{
    #region Public Methods

    /// <inheritdoc />
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.ToTable(DbSchemaConstants.UsersTable);

        builder.HasKey(u => u.Id);

        builder.Property(u => u.FullName)
            .IsRequired()
            .HasMaxLength(DbSchemaConstants.NameMaxLength);

        builder.Property(u => u.Email)
            .IsRequired()
            .HasMaxLength(DbSchemaConstants.EmailMaxLength);

        builder.Property(u => u.PasswordHash)
            .IsRequired()
            .HasMaxLength(DbSchemaConstants.PasswordHashMaxLength);

        builder.Property(u => u.Role)
            .IsRequired()
            .HasConversion<string>()
            .HasMaxLength(DbSchemaConstants.EnumMaxLength);

        builder.Property(u => u.IsActive)
            .IsRequired()
            .HasDefaultValue(true);

        builder.Property(u => u.IsDeleted)
            .IsRequired()
            .HasDefaultValue(false);

        builder.HasIndex(u => u.Email)
            .IsUnique()
            .HasFilter(DbSchemaConstants.NotDeletedFilter);

        builder.HasQueryFilter(u => !u.IsDeleted);
    }

    #endregion
}
