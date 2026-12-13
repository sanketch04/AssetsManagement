using Assets.Domain.Dtos.Assignments;
using FluentValidation;

namespace Assets.Api.Validators.Assignments;

public sealed class AssignAssetValidator : AbstractValidator<AssignAssetDto>
{
    #region Constructor

    public AssignAssetValidator()
    {
        RuleFor(x => x.AssetId).GreaterThan(0);
        RuleFor(x => x.EmployeeId).GreaterThan(0);
        RuleFor(x => x.ConditionAtIssue).IsInEnum();
        RuleFor(x => x.Remarks).MaximumLength(1000);
    }

    #endregion
}
