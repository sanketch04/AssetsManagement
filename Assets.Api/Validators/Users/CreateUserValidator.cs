using Assets.Domain.Dtos.Users;
using FluentValidation;

namespace Assets.Api.Validators.Users;

public sealed class CreateUserValidator : AbstractValidator<CreateUserDto>
{
    #region Constructor

    public CreateUserValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().MinimumLength(2).MaximumLength(150);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(200);
        RuleFor(x => x.Password).NotEmpty().MinimumLength(8).MaximumLength(100);
        RuleFor(x => x.Role).IsInEnum();
    }

    #endregion
}
