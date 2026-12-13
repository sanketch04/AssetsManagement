using Assets.Domain.Dtos.Assets;
using FluentValidation;

namespace Assets.Api.Validators.Assets;

public sealed class AssetSendToRepairValidator : AbstractValidator<AssetSendToRepairDto>
{
    #region Constructor

    public AssetSendToRepairValidator()
    {
        RuleFor(x => x.Reason).NotEmpty().MaximumLength(1000);
    }

    #endregion
}
