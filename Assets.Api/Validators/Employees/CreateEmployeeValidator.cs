using Assets.Domain.Dtos.Employees;
using FluentValidation;

namespace Assets.Api.Validators.Employees;

public sealed class CreateEmployeeValidator : AbstractValidator<CreateEmployeeDto>
{
    #region Constructor

    public CreateEmployeeValidator()
    {
        RuleFor(x => x.EmployeeCode).NotEmpty().MinimumLength(2).MaximumLength(50);
        RuleFor(x => x.FullName).NotEmpty().MinimumLength(2).MaximumLength(150);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(200);
        RuleFor(x => x.Phone).MaximumLength(30);
        RuleFor(x => x.Department).NotEmpty().MaximumLength(150);
        RuleFor(x => x.Designation).NotEmpty().MaximumLength(150);
    }

    #endregion
}
