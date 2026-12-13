using Assets.Common.Constants;

namespace Assets.Infrastructure.Options;

public sealed class JwtOptions
{
    #region Fields

    public const string SectionName = ConfigSectionNames.JwtSection;

    #endregion

    #region Properties

    public string Issuer { get; set; } = string.Empty;

    public string Audience { get; set; } = string.Empty;

    public string SecretKey { get; set; } = string.Empty;

    public int ExpiryMinutes { get; set; } = 480;

    #endregion
}
