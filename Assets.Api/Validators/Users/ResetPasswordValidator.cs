using Assets.Common.Constants;
using Assets.Domain.Dtos.Users;
using FluentValidation;

namespace Assets.Api.Validators.Users;

/// <summary>
/// Validates password reset requests.
/// </summary>
public sealed class ResetPasswordValidator : AbstractValidator<ResetPasswordDto>
{
    #region Constructor

    /// <summary>
    /// Configures validation rules for <see cref="ResetPasswordDto"/>.
    /// </summary>
    public ResetPasswordValidator()
    {
        RuleFor(x => x.NewPassword)
            .NotEmpty()
            .MinimumLength(ValidationConstants.MinimumPasswordLength)
            .MaximumLength(ValidationConstants.MaximumPasswordLength);
    }

    #endregion
}
