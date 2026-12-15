using Assets.Common.Constants;
using Assets.Domain.Dtos.Assignments;
using Assets.Domain.Enums;
using FluentValidation;

namespace Assets.Api.Validators.Assignments;

public sealed class ReturnAssetValidator : AbstractValidator<ReturnAssetDto>
{
    #region Constructor

    public ReturnAssetValidator()
    {
        RuleFor(x => x.ConditionAtReturn).IsInEnum();

        RuleFor(x => x.DamageNotes)
            .NotEmpty()
            .WithMessage(AppMessages.DamageNotesRequired)
            .MaximumLength(1000)
            .When(x => x.HasDamage);

        RuleFor(x => x.ConditionAtReturn)
            .Must(c => c is not (AssetCondition.New or AssetCondition.Good or AssetCondition.Refurbished))
            .WithMessage(AppMessages.DamagedConditionCannotBeGood)
            .When(x => x.HasDamage);

        RuleFor(x => x.Remarks).MaximumLength(1000);
    }

    #endregion
}
