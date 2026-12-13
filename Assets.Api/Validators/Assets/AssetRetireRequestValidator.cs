using Assets.Domain.Dtos.Assets;
using FluentValidation;

namespace Assets.Api.Validators.Assets;

public sealed class AssetRetireRequestValidator : AbstractValidator<AssetRetireRequestDto>
{
    #region Constructor

    public AssetRetireRequestValidator()
    {
        RuleFor(x => x.Reason).NotEmpty().MaximumLength(1000);
    }

    #endregion
}
