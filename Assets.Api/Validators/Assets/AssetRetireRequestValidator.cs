using Assets.Common.Constants;
using Assets.Domain.Dtos.Assets;
using FluentValidation;

namespace Assets.Api.Validators.Assets;

/// <summary>
/// Validates asset retirement requests.
/// </summary>
public sealed class AssetRetireRequestValidator : AbstractValidator<AssetRetireRequestDto>
{
    #region Constructor

    /// <summary>
    /// Configures validation rules for <see cref="AssetRetireRequestDto"/>.
    /// </summary>
    public AssetRetireRequestValidator()
    {
        RuleFor(x => x.Reason)
            .NotEmpty()
            .MaximumLength(DbSchemaConstants.NotesMaxLength);
    }

    #endregion
}
