using Assets.Common.Helpers;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Assets.Infrastructure.Data;

/// <summary>
/// Design-time factory enabling EF Core CLI tooling without requiring a running host.
/// </summary>
public sealed class AssetsDbContextFactory : IDesignTimeDbContextFactory<AssetsDbContext>
{
    #region Fields

    private const string DesignTimeConnectionString =
        "Server=localhost\\SQLEXPRESS;Database=AssetsManagement;Trusted_Connection=True;TrustServerCertificate=True;";

    #endregion

    #region Public Methods

    /// <inheritdoc />
    public AssetsDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<AssetsDbContext>();
        optionsBuilder.UseSqlServer(DesignTimeConnectionString);

        return new AssetsDbContext(optionsBuilder.Options, new SystemClock(), new NullCurrentUserService());
    }

    #endregion
}
