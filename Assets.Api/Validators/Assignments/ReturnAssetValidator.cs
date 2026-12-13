using Assets.Common.Constants;
using Assets.Domain.Dtos.Assignments;
using Assets.Domain.Enums;
using FluentValidation;

namespace Assets.Api.Validators.Assignments;

/// <summary>
/// Validates asset collection/return requests.
/// </summary>
public sealed class ReturnAssetValidator : AbstractValidator<ReturnAssetDto>
{
    #region Constructor

    /// <summary>
    /// Configures validation rules for <see cref="ReturnAssetDto"/>.
    /// </summary>
    public ReturnAssetValidator()
    {
        RuleFor(x => x.ConditionAtReturn)
            .IsInEnum();

        RuleFor(x => x.DamageNotes)
            .NotEmpty()
            .WithMessage(AppMessages.DamageNotesRequired)
            .MaximumLength(DbSchemaConstants.NotesMaxLength)
            .When(x => x.HasDamage);

        RuleFor(x => x.ConditionAtReturn)
            .Must(c => c is not (AssetCondition.New or AssetCondition.Good))
            .WithMessage(AppMessages.DamagedConditionCannotBeGood)
            .When(x => x.HasDamage);

        RuleFor(x => x.Remarks)
            .MaximumLength(DbSchemaConstants.NotesMaxLength);
    }

    #endregion
}
