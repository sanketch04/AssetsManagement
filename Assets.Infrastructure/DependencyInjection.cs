using Assets.Common.Constants;
using Assets.Common.Helpers;
using Assets.Domain.Interfaces.Repositories;
using Assets.Domain.Interfaces.Services;
using Assets.Domain.Mappings;
using Assets.Infrastructure.Data;
using Assets.Infrastructure.Data.Seed;
using Assets.Infrastructure.Options;
using Assets.Infrastructure.Repositories;
using Assets.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Assets.Infrastructure;

/// <summary>
/// Registers infrastructure persistence, repositories, domain services, and configuration options.
/// </summary>
public static class DependencyInjection
{
    #region Public Methods

    /// <summary>
    /// Adds EF Core, repositories, unit of work, seeding, and application services to the DI container.
    /// </summary>
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        ConfigureOptions(services, configuration);

        services.AddSingleton<IClock, SystemClock>();

        var connectionString = configuration.GetConnectionString(ConfigSectionNames.DefaultConnection)
            ?? throw new InvalidOperationException(string.Format(AppMessages.ConnectionStringMissing, ConfigSectionNames.DefaultConnection));

        services.AddDbContext<AssetsDbContext>(options =>
            options.UseSqlServer(connectionString, sqlOptions => sqlOptions.EnableRetryOnFailure()));

        services.AddAutoMapper(typeof(AssetProfile).Assembly);

        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<ICategoryRepository, CategoryRepository>();
        services.AddScoped<IEmployeeRepository, EmployeeRepository>();
        services.AddScoped<IAssetRepository, AssetRepository>();
        services.AddScoped<IAssignmentRepository, AssignmentRepository>();
        services.AddScoped<IAssetHistoryRepository, AssetHistoryRepository>();
        services.AddScoped<IDashboardRepository, DashboardRepository>();
        services.AddScoped<IUnitOfWork, UnitOfWork>();

        services.AddScoped<IJwtTokenGenerator, JwtTokenGenerator>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IUserService, UserService>();
        services.AddScoped<ICategoryService, CategoryService>();
        services.AddScoped<IEmployeeService, EmployeeService>();
        services.AddScoped<IAssetService, AssetService>();
        services.AddScoped<IAssignmentService, AssignmentService>();
        services.AddScoped<IDashboardService, DashboardService>();

        services.AddScoped<DbSeeder>();

        return services;
    }

    #endregion

    #region Private Methods

    private static void ConfigureOptions(IServiceCollection services, IConfiguration configuration)
    {
        var jwtSection = configuration.GetSection(JwtOptions.SectionName);
        services.Configure<JwtOptions>(opts =>
        {
            opts.Issuer = jwtSection[nameof(JwtOptions.Issuer)] ?? string.Empty;
            opts.Audience = jwtSection[nameof(JwtOptions.Audience)] ?? string.Empty;
            opts.SecretKey = jwtSection[nameof(JwtOptions.SecretKey)] ?? string.Empty;
            if (int.TryParse(jwtSection[nameof(JwtOptions.ExpiryMinutes)], out var expiryMinutes))
            {
                opts.ExpiryMinutes = expiryMinutes;
            }
        });

        var seedSection = configuration.GetSection(SeedOptions.SectionName);
        services.Configure<SeedOptions>(opts =>
        {
            opts.SuperAdminFullName = seedSection[nameof(SeedOptions.SuperAdminFullName)] ?? string.Empty;
            opts.SuperAdminEmail = seedSection[nameof(SeedOptions.SuperAdminEmail)] ?? string.Empty;
            opts.SuperAdminPassword = seedSection[nameof(SeedOptions.SuperAdminPassword)] ?? string.Empty;
            opts.AdminFullName = seedSection[nameof(SeedOptions.AdminFullName)] ?? string.Empty;
            opts.AdminEmail = seedSection[nameof(SeedOptions.AdminEmail)] ?? string.Empty;
            opts.AdminPassword = seedSection[nameof(SeedOptions.AdminPassword)] ?? string.Empty;
        });
    }

    #endregion
}
