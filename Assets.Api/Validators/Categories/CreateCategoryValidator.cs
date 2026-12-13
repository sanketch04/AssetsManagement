using Assets.Domain.Dtos.Categories;
using FluentValidation;

namespace Assets.Api.Validators.Categories;

public sealed class CreateCategoryValidator : AbstractValidator<CreateCategoryDto>
{
    #region Constructor

    public CreateCategoryValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MinimumLength(2).MaximumLength(150);
        RuleFor(x => x.Code).NotEmpty().MinimumLength(2).MaximumLength(20);
        RuleFor(x => x.Description).MaximumLength(500);
        RuleFor(x => x.FieldTemplateJson).NotNull();
    }

    #endregion
}
