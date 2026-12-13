using Assets.Common.Constants;
using Assets.Domain.Dtos.Auth;
using FluentValidation;

namespace Assets.Api.Validators.Auth;

/// <summary>
/// Validates login credentials payload.
/// </summary>
public sealed class LoginRequestValidator : AbstractValidator<LoginRequestDto>
{
    #region Constructor

    /// <summary>
    /// Configures validation rules for <see cref="LoginRequestDto"/>.
    /// </summary>
    public LoginRequestValidator()
    {
        RuleFor(x => x.Email)
            .NotEmpty()
            .EmailAddress()
            .MaximumLength(DbSchemaConstants.EmailMaxLength);

        RuleFor(x => x.Password)
            .NotEmpty()
            .MaximumLength(ValidationConstants.MaximumPasswordLength);
    }

    #endregion
}
