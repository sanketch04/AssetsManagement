using Assets.Domain.Dtos.Auth;
using FluentValidation;

namespace Assets.Api.Validators.Auth;

public sealed class LoginRequestValidator : AbstractValidator<LoginRequestDto>
{
    #region Constructor

    public LoginRequestValidator()
    {
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(200);
        RuleFor(x => x.Password).NotEmpty().MaximumLength(100);
    }

    #endregion
}
