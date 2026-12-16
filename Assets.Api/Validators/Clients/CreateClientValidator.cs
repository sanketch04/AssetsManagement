using Assets.Domain.Dtos.Clients;
using FluentValidation;

namespace Assets.Api.Validators.Clients;

public sealed class CreateClientValidator : AbstractValidator<CreateClientDto>
{
    #region Constructor

    public CreateClientValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MinimumLength(2).MaximumLength(150);
        RuleFor(x => x.ContactPersonName).NotEmpty().MinimumLength(2).MaximumLength(150);
        RuleFor(x => x.ContactEmail).NotEmpty().EmailAddress().MaximumLength(200);
        RuleFor(x => x.ContactPhone).NotEmpty().MaximumLength(30);
        RuleFor(x => x.Address).MaximumLength(500);
        RuleFor(x => x.Notes).MaximumLength(1000);
    }

    #endregion
}
