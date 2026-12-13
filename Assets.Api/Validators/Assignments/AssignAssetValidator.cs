using Assets.Common.Constants;
using Assets.Domain.Dtos.Assignments;
using FluentValidation;

namespace Assets.Api.Validators.Assignments;

/// <summary>
/// Validates asset assignment requests.
/// </summary>
public sealed class AssignAssetValidator : AbstractValidator<AssignAssetDto>
{
    #region Constructor

    /// <summary>
    /// Configures validation rules for <see cref="AssignAssetDto"/>.
    /// </summary>
    public AssignAssetValidator()
    {
        RuleFor(x => x.AssetId)
            .GreaterThan(0);

        RuleFor(x => x.EmployeeId)
            .GreaterThan(0);

        RuleFor(x => x.ConditionAtIssue)
            .IsInEnum();

        RuleFor(x => x.Remarks)
            .MaximumLength(DbSchemaConstants.NotesMaxLength);
    }

    #endregion
}
