using Assets.Domain.Enums;
using Assets.Domain.Interfaces.Services;

namespace Assets.Infrastructure.Data;

/// <summary>
/// Fallback <see cref="ICurrentUserService"/> used during design-time tooling and background seeding.
/// </summary>
internal sealed class NullCurrentUserService : ICurrentUserService
{
    #region Properties

    public int? UserId => null;

    public string? Email => null;

    public string? FullName => null;

    public UserRole? Role => null;

    public bool IsAuthenticated => false;

    public bool IsSuperAdmin => false;

    #endregion
}
