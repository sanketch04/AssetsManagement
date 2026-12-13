using Assets.Domain.Dtos.Assets;
using FluentValidation;

namespace Assets.Api.Validators.Assets;

public sealed class AssetMarkRepairedValidator : AbstractValidator<AssetMarkRepairedDto>
{
    #region Constructor

    public AssetMarkRepairedValidator()
    {
        RuleFor(x => x.Condition).IsInEnum();
        RuleFor(x => x.Notes).MaximumLength(1000);
    }

    #endregion
}
