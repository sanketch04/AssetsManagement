using Assets.Common.Helpers;

namespace Assets.Tests.Fakes;

/// <summary>
/// Deterministic clock for unit testing time-sensitive business rules.
/// </summary>
internal sealed class FakeClock : IClock
{
    #region Properties

    public DateTime UtcNow { get; set; } = new(2026, 12, 13, 10, 0, 0, DateTimeKind.Utc);

    #endregion
}
