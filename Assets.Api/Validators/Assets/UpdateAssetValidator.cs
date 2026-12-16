using Assets.Domain.Dtos.Assets;
using FluentValidation;

namespace Assets.Api.Validators.Assets;

public sealed class UpdateAssetValidator : AbstractValidator<UpdateAssetDto>
{
    #region Constructor

    public UpdateAssetValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MinimumLength(2).MaximumLength(150);
        RuleFor(x => x.SerialNumber).MaximumLength(100);
        RuleFor(x => x.Brand).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Model).NotEmpty().MaximumLength(100);
        RuleFor(x => x.CategoryId).GreaterThan(0);
        RuleFor(x => x.PurchaseDate).NotEmpty();

        When(x => !x.ClientId.HasValue, () =>
        {
            RuleFor(x => x.Cost).GreaterThan(0m).LessThanOrEqualTo(10_000_000m);
        });

        When(x => x.ClientId.HasValue, () =>
        {
            RuleFor(x => x.ClientId!.Value).GreaterThan(0);
            RuleFor(x => x.Cost).GreaterThanOrEqualTo(0m).LessThanOrEqualTo(10_000_000m);
        });

        RuleFor(x => x.Location).NotEmpty().MaximumLength(150);
        RuleFor(x => x.CurrentCondition).IsInEnum();
        RuleFor(x => x.Notes).MaximumLength(1000);
    }

    #endregion
}
