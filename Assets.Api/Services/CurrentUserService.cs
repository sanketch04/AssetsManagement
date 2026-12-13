using Assets.Common.Constants;
using Assets.Domain.Enums;
using Assets.Domain.Interfaces.Services;

namespace Assets.Api.Services;

/// <summary>
/// Reads the authenticated user's identity and role from the current HTTP context claims.
/// </summary>
public sealed class CurrentUserService : ICurrentUserService
{
    #region Fields

    private readonly IHttpContextAccessor _httpContextAccessor;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="CurrentUserService"/>.
    /// </summary>
    public CurrentUserService(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    #endregion

    #region Properties

    public int? UserId
    {
        get
        {
            var raw = _httpContextAccessor.HttpContext?.User.FindFirst(ClaimTypesCustom.UserId)?.Value;
            return int.TryParse(raw, out var id) ? id : null;
        }
    }

    public string? Email => _httpContextAccessor.HttpContext?.User.FindFirst(ClaimTypesCustom.Email)?.Value;

    public string? FullName => _httpContextAccessor.HttpContext?.User.FindFirst(ClaimTypesCustom.FullName)?.Value;

    public UserRole? Role
    {
        get
        {
            var raw = _httpContextAccessor.HttpContext?.User.FindFirst(ClaimTypesCustom.Role)?.Value;
            return Enum.TryParse<UserRole>(raw, ignoreCase: true, out var role) ? role : null;
        }
    }

    public bool IsAuthenticated => _httpContextAccessor.HttpContext?.User.Identity?.IsAuthenticated ?? false;

    public bool IsSuperAdmin => Role == UserRole.SuperAdmin;

    #endregion
}
