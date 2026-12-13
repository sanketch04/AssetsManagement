using FluentValidation;
using Microsoft.AspNetCore.Mvc.Filters;

namespace Assets.Api.Filters;

/// <summary>
/// Automatically resolves and runs registered FluentValidation validators for controller action arguments.
/// </summary>
public sealed class ValidationActionFilter : IAsyncActionFilter
{
    #region Fields

    private readonly IServiceProvider _serviceProvider;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="ValidationActionFilter"/>.
    /// </summary>
    public ValidationActionFilter(IServiceProvider serviceProvider)
    {
        _serviceProvider = serviceProvider;
    }

    #endregion

    #region Public Methods

    /// <inheritdoc />
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        foreach (var argument in context.ActionArguments.Values)
        {
            if (argument is null)
            {
                continue;
            }

            var validatorType = typeof(IValidator<>).MakeGenericType(argument.GetType());
            if (_serviceProvider.GetService(validatorType) is not IValidator validator)
            {
                continue;
            }

            var validationContext = new ValidationContext<object>(argument);
            var result = await validator.ValidateAsync(validationContext, context.HttpContext.RequestAborted);
            if (!result.IsValid)
            {
                throw new ValidationException(result.Errors);
            }
        }

        await next();
    }

    #endregion
}
