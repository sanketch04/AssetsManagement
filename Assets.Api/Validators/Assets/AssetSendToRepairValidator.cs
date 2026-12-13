using Assets.Common.Constants;
using Assets.Domain.Dtos.Assets;
using FluentValidation;

namespace Assets.Api.Validators.Assets;

/// <summary>
/// Validates send-to-repair requests.
/// </summary>
public sealed class AssetSendToRepairValidator : AbstractValidator<AssetSendToRepairDto>
{
    #region Constructor

    /// <summary>
    /// Configures validation rules for <see cref="AssetSendToRepairDto"/>.
    /// </summary>
    public AssetSendToRepairValidator()
    {
        RuleFor(x => x.Reason)
            .NotEmpty()
            .MaximumLength(DbSchemaConstants.NotesMaxLength);
    }

    #endregion
}
