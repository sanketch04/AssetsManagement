using Assets.Common.Constants;
using Assets.Domain.Dtos.Assets;
using FluentValidation;

namespace Assets.Api.Validators.Assets;

/// <summary>
/// Validates mark-repaired requests.
/// </summary>
public sealed class AssetMarkRepairedValidator : AbstractValidator<AssetMarkRepairedDto>
{
    #region Constructor

    /// <summary>
    /// Configures validation rules for <see cref="AssetMarkRepairedDto"/>.
    /// </summary>
    public AssetMarkRepairedValidator()
    {
        RuleFor(x => x.Condition)
            .IsInEnum();

        RuleFor(x => x.Notes)
            .MaximumLength(DbSchemaConstants.NotesMaxLength);
    }

    #endregion
}
