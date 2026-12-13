using Assets.Common.Constants;
using Assets.Domain.Dtos.Users;
using FluentValidation;

namespace Assets.Api.Validators.Users;

/// <summary>
/// Validates user update requests.
/// </summary>
public sealed class UpdateUserValidator : AbstractValidator<UpdateUserDto>
{
    #region Constructor

    /// <summary>
    /// Configures validation rules for <see cref="UpdateUserDto"/>.
    /// </summary>
    public UpdateUserValidator()
    {
        RuleFor(x => x.FullName)
            .NotEmpty()
            .MinimumLength(ValidationConstants.MinimumNameLength)
            .MaximumLength(DbSchemaConstants.NameMaxLength);

        RuleFor(x => x.Role)
            .IsInEnum();
    }

    #endregion
}
