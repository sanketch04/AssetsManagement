using Assets.Common.Constants;
using Assets.Domain.Dtos.Employees;
using FluentValidation;

namespace Assets.Api.Validators.Employees;

/// <summary>
/// Validates employee creation requests.
/// </summary>
public sealed class CreateEmployeeValidator : AbstractValidator<CreateEmployeeDto>
{
    #region Constructor

    /// <summary>
    /// Configures validation rules for <see cref="CreateEmployeeDto"/>.
    /// </summary>
    public CreateEmployeeValidator()
    {
        RuleFor(x => x.EmployeeCode)
            .NotEmpty()
            .MinimumLength(ValidationConstants.MinimumCodeLength)
            .MaximumLength(DbSchemaConstants.CodeMaxLength);

        RuleFor(x => x.FullName)
            .NotEmpty()
            .MinimumLength(ValidationConstants.MinimumNameLength)
            .MaximumLength(DbSchemaConstants.NameMaxLength);

        RuleFor(x => x.Email)
            .NotEmpty()
            .EmailAddress()
            .MaximumLength(DbSchemaConstants.EmailMaxLength);

        RuleFor(x => x.Phone)
            .MaximumLength(DbSchemaConstants.PhoneMaxLength);

        RuleFor(x => x.Department)
            .NotEmpty()
            .MaximumLength(DbSchemaConstants.NameMaxLength);

        RuleFor(x => x.Designation)
            .NotEmpty()
            .MaximumLength(DbSchemaConstants.NameMaxLength);
    }

    #endregion
}
