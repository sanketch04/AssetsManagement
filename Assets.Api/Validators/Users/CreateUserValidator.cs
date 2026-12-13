using Assets.Common.Constants;
using Assets.Domain.Dtos.Users;
using FluentValidation;

namespace Assets.Api.Validators.Users;

/// <summary>
/// Validates user creation requests.
/// </summary>
public sealed class CreateUserValidator : AbstractValidator<CreateUserDto>
{
    #region Constructor

    /// <summary>
    /// Configures validation rules for <see cref="CreateUserDto"/>.
    /// </summary>
    public CreateUserValidator()
    {
        RuleFor(x => x.FullName)
            .NotEmpty()
            .MinimumLength(ValidationConstants.MinimumNameLength)
            .MaximumLength(DbSchemaConstants.NameMaxLength);

        RuleFor(x => x.Email)
            .NotEmpty()
            .EmailAddress()
            .MaximumLength(DbSchemaConstants.EmailMaxLength);

        RuleFor(x => x.Password)
            .NotEmpty()
            .MinimumLength(ValidationConstants.MinimumPasswordLength)
            .MaximumLength(ValidationConstants.MaximumPasswordLength);

        RuleFor(x => x.Role)
            .IsInEnum();
    }

    #endregion
}
