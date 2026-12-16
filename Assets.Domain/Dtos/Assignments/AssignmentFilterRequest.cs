using Assets.Common.Responses;
using Assets.Domain.Enums;

namespace Assets.Domain.Dtos.Assignments;

/// <summary>
/// Query parameters for filtering and paging asset assignments.
/// </summary>
public sealed class AssignmentFilterRequest : PagedRequest
{
    #region Properties

    public bool? IsActive { get; set; }

    public int? EmployeeId { get; set; }

    public int? AssetId { get; set; }

    public AssetScope Scope { get; set; } = AssetScope.Company;

    public int? ClientId { get; set; }

    public DateTime? FromDate { get; set; }

    public DateTime? ToDate { get; set; }

    #endregion
}
