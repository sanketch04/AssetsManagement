using Assets.Common.Responses;
using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.Assets;

public sealed class AssetFilterRequest : PagedRequest
{
    #region Properties

    public int? CategoryId { get; set; }

    public AssetStatus? Status { get; set; }

    public AssetCondition? Condition { get; set; }

    public int? WarrantyExpiringInDays { get; set; }

    public int? AssignedEmployeeId { get; set; }

    public bool? IsAssigned { get; set; }

    public bool? IsDamaged { get; set; }

    public AssetScope Scope { get; set; } = AssetScope.Company;

    public int? ClientId { get; set; }

    #endregion
}
