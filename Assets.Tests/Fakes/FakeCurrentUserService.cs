using Assets.Domain.Enums;
using Assets.Domain.Interfaces.Services;

namespace Assets.Tests.Fakes;

/// <summary>
/// Configurable current-user test double for role and identity rule tests.
/// </summary>
internal sealed class FakeCurrentUserService : ICurrentUserService
{
    #region Properties

    public int? UserId { get; set; } = 1;

    public string? Email { get; set; } = "actor@company.local";

    public string? FullName { get; set; } = "Test Actor";

    public UserRole? Role { get; set; } = UserRole.SuperAdmin;

    public bool IsAuthenticated => UserId.HasValue;

    public bool IsSuperAdmin => Role == UserRole.SuperAdmin;

    #endregion
}
