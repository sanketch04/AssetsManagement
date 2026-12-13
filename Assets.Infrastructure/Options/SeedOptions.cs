using Assets.Common.Constants;

namespace Assets.Infrastructure.Options;

public sealed class SeedOptions
{
    #region Fields

    public const string SectionName = ConfigSectionNames.SeedSection;

    #endregion

    #region Properties

    public string SuperAdminFullName { get; set; } = string.Empty;

    public string SuperAdminEmail { get; set; } = string.Empty;

    public string SuperAdminPassword { get; set; } = string.Empty;

    public string AdminFullName { get; set; } = string.Empty;

    public string AdminEmail { get; set; } = string.Empty;

    public string AdminPassword { get; set; } = string.Empty;

    #endregion
}
