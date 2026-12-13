using Assets.Domain.Dtos.Users;
using FluentValidation;

namespace Assets.Api.Validators.Users;

public sealed class UpdateUserValidator : AbstractValidator<UpdateUserDto>
{
    #region Constructor

    public UpdateUserValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().MinimumLength(2).MaximumLength(150);
        RuleFor(x => x.Role).IsInEnum();
    }

    #endregion
}
