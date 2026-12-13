using Assets.Domain.Dtos.Users;
using FluentValidation;

namespace Assets.Api.Validators.Users;

public sealed class ResetPasswordValidator : AbstractValidator<ResetPasswordDto>
{
    #region Constructor

    public ResetPasswordValidator()
    {
        RuleFor(x => x.NewPassword).NotEmpty().MinimumLength(8).MaximumLength(100);
    }

    #endregion
}
