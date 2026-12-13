using Assets.Common.Constants;
using Assets.Domain.Dtos.Categories;
using FluentValidation;

namespace Assets.Api.Validators.Categories;

/// <summary>
/// Validates category update requests.
/// </summary>
public sealed class UpdateCategoryValidator : AbstractValidator<UpdateCategoryDto>
{
    #region Constructor

    /// <summary>
    /// Configures validation rules for <see cref="UpdateCategoryDto"/>.
    /// </summary>
    public UpdateCategoryValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty()
            .MinimumLength(ValidationConstants.MinimumNameLength)
            .MaximumLength(DbSchemaConstants.NameMaxLength);

        RuleFor(x => x.Code)
            .NotEmpty()
            .MinimumLength(ValidationConstants.MinimumCodeLength)
            .MaximumLength(DbSchemaConstants.CategoryCodeMaxLength);

        RuleFor(x => x.Description)
            .MaximumLength(DbSchemaConstants.DescriptionMaxLength);

        RuleFor(x => x.FieldTemplateJson)
            .NotNull();
    }

    #endregion
}
