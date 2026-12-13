using Assets.Common.Constants;
using Assets.Domain.Dtos.Assets;
using FluentValidation;

namespace Assets.Api.Validators.Assets;

/// <summary>
/// Validates asset update requests.
/// </summary>
public sealed class UpdateAssetValidator : AbstractValidator<UpdateAssetDto>
{
    #region Constructor

    /// <summary>
    /// Configures validation rules for <see cref="UpdateAssetDto"/>.
    /// </summary>
    public UpdateAssetValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty()
            .MinimumLength(ValidationConstants.MinimumNameLength)
            .MaximumLength(DbSchemaConstants.NameMaxLength);

        RuleFor(x => x.SerialNumber)
            .MaximumLength(DbSchemaConstants.SerialNumberMaxLength);

        RuleFor(x => x.Brand)
            .NotEmpty()
            .MaximumLength(DbSchemaConstants.BrandModelMaxLength);

        RuleFor(x => x.Model)
            .NotEmpty()
            .MaximumLength(DbSchemaConstants.BrandModelMaxLength);

        RuleFor(x => x.CategoryId)
            .GreaterThan(0);

        RuleFor(x => x.PurchaseDate)
            .NotEmpty();

        RuleFor(x => x.Cost)
            .GreaterThanOrEqualTo(ValidationConstants.MinimumCost)
            .LessThanOrEqualTo(ValidationConstants.MaximumCost);

        RuleFor(x => x.Location)
            .NotEmpty()
            .MaximumLength(DbSchemaConstants.LocationMaxLength);

        RuleFor(x => x.CurrentCondition)
            .IsInEnum();

        RuleFor(x => x.Notes)
            .MaximumLength(DbSchemaConstants.NotesMaxLength);
    }

    #endregion
}
