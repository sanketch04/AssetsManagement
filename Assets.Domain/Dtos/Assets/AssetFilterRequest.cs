using Assets.Common.Responses;
using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.Assets;

/// <summary>
/// Query parameters for filtering and paging assets.
/// </summary>
public sealed class AssetFilterRequest : PagedRequest
{
    #region Properties

    public int? CategoryId { get; set; }

    public AssetStatus? Status { get; set; }

    public AssetCondition? Condition { get; set; }

    public int? WarrantyExpiringInDays { get; set; }

    public int? AssignedEmployeeId { get; set; }

    #endregion
}
