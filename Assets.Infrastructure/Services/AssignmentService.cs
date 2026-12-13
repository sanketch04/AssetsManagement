using Assets.Common.Constants;
using Assets.Common.Exceptions;
using Assets.Common.Helpers;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Assignments;
using Assets.Domain.Entities;
using Assets.Domain.Enums;
using Assets.Domain.Interfaces.Repositories;
using Assets.Domain.Interfaces.Services;
using AutoMapper;
using Microsoft.Extensions.Logging;

namespace Assets.Infrastructure.Services;

/// <summary>
/// Implements transactional asset assignment and return/collection workflows with timeline logging.
/// </summary>
public sealed class AssignmentService : IAssignmentService
{
    #region Fields

    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUserService _currentUserService;
    private readonly IClock _clock;
    private readonly IMapper _mapper;
    private readonly ILogger<AssignmentService> _logger;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="AssignmentService"/>.
    /// </summary>
    public AssignmentService(
        IUnitOfWork unitOfWork,
        ICurrentUserService currentUserService,
        IClock clock,
        IMapper mapper,
        ILogger<AssignmentService> logger)
    {
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
        _clock = clock;
        _mapper = mapper;
        _logger = logger;
    }

    #endregion

    #region Public Methods

    /// <inheritdoc />
    public Task<PagedResult<AssetAssignmentDto>> GetPagedAsync(
        AssignmentFilterRequest filter,
        CancellationToken cancellationToken = default)
    {
        return _unitOfWork.Assignments.GetPagedAsync(filter, cancellationToken);
    }

    /// <inheritdoc />
    public async Task<AssetAssignmentDto> AssignAsync(AssignAssetDto request, CancellationToken cancellationToken = default)
    {
        var asset = await _unitOfWork.Assets.GetWithCategoryForUpdateAsync(request.AssetId, cancellationToken)
            ?? throw new NotFoundException(AppMessages.AssetNotFound);

        if (asset.Status != AssetStatus.Available)
        {
            throw new BusinessRuleException(AppMessages.AssetNotAvailableForAssign);
        }

        if (await _unitOfWork.Assignments.HasActiveAssignmentForAssetAsync(asset.Id, cancellationToken))
        {
            throw new ConflictException(AppMessages.AssetAlreadyHasActiveAssignment);
        }

        var employee = await _unitOfWork.Employees.GetByIdAsync(request.EmployeeId, cancellationToken)
            ?? throw new NotFoundException(AppMessages.EmployeeNotFound);

        if (!employee.IsActive)
        {
            throw new BusinessRuleException(AppMessages.EmployeeInactive);
        }

        var utcNow = _clock.UtcNow;
        var assignedOn = NormalizeUtcDateTime(request.AssignedOn, utcNow);
        if (assignedOn > utcNow)
        {
            throw new BusinessRuleException(AppMessages.AssignedOnCannotBeFuture);
        }

        var (actorId, actorName) = await GetActorInfoAsync(cancellationToken);

        var assignment = new AssetAssignment
        {
            AssetId = asset.Id,
            EmployeeId = employee.Id,
            AssignedByUserId = actorId,
            AssignedOn = assignedOn,
            ConditionAtIssue = request.ConditionAtIssue,
            IssueRemarks = string.IsNullOrWhiteSpace(request.Remarks) ? null : request.Remarks.Trim()
        };

        asset.Status = AssetStatus.Assigned;
        asset.CurrentCondition = request.ConditionAtIssue;

        var history = new AssetHistory
        {
            AssetId = asset.Id,
            EventType = AssetHistoryEventType.Assigned,
            Description = string.Format(
                AppMessages.HistoryAssetAssigned,
                employee.FullName,
                employee.Department,
                actorName),
            EmployeeId = employee.Id,
            Assignment = assignment,
            PerformedByUserId = actorId,
            EventOn = assignedOn
        };

        await _unitOfWork.ExecuteInTransactionAsync(async ct =>
        {
            await _unitOfWork.Assignments.AddAsync(assignment, ct);
            await _unitOfWork.AssetHistory.AddAsync(history, ct);
            await _unitOfWork.SaveChangesAsync(ct);
        }, cancellationToken);

        _logger.LogInformation(
            "Asset {AssetId} ({AssetTag}) assigned to Employee {EmployeeId} by User {UserId}. Assignment {AssignmentId}.",
            asset.Id,
            asset.AssetTag,
            employee.Id,
            actorId,
            assignment.Id);

        var created = await _unitOfWork.Assignments.GetByIdWithDetailsAsync(assignment.Id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.AssignmentNotFound);

        return _mapper.Map<AssetAssignmentDto>(created);
    }

    /// <inheritdoc />
    public async Task<AssetAssignmentDto> ReturnAsync(
        int assignmentId,
        ReturnAssetDto request,
        CancellationToken cancellationToken = default)
    {
        var assignment = await _unitOfWork.Assignments.GetByIdWithDetailsForUpdateAsync(assignmentId, cancellationToken)
            ?? throw new NotFoundException(AppMessages.AssignmentNotFound);

        if (!assignment.IsActive)
        {
            throw new BusinessRuleException(AppMessages.AssignmentAlreadyReturned);
        }

        var utcNow = _clock.UtcNow;
        var returnedOn = NormalizeUtcDateTime(request.ReturnedOn, utcNow);
        if (returnedOn < assignment.AssignedOn)
        {
            throw new BusinessRuleException(AppMessages.ReturnedOnBeforeAssignedOn);
        }

        if (returnedOn > utcNow)
        {
            throw new BusinessRuleException(AppMessages.ReturnedOnCannotBeFuture);
        }

        ValidateDamageRules(request);

        var (actorId, actorName) = await GetActorInfoAsync(cancellationToken);

        assignment.ReturnedOn = returnedOn;
        assignment.CollectedByUserId = actorId;
        assignment.ConditionAtReturn = request.ConditionAtReturn;
        assignment.HasDamage = request.HasDamage;
        assignment.DamageNotes = request.HasDamage ? request.DamageNotes!.Trim() : null;
        assignment.ReturnRemarks = string.IsNullOrWhiteSpace(request.Remarks) ? null : request.Remarks.Trim();

        assignment.Asset.CurrentCondition = request.ConditionAtReturn;
        assignment.Asset.Status = DetermineStatusAfterReturn(request.ConditionAtReturn);

        var collectedHistory = new AssetHistory
        {
            AssetId = assignment.AssetId,
            EventType = AssetHistoryEventType.Collected,
            Description = string.Format(
                AppMessages.HistoryAssetCollected,
                assignment.Employee.FullName,
                assignment.Employee.Department,
                actorName,
                request.ConditionAtReturn),
            EmployeeId = assignment.EmployeeId,
            AssignmentId = assignment.Id,
            PerformedByUserId = actorId,
            EventOn = returnedOn
        };

        await _unitOfWork.ExecuteInTransactionAsync(async ct =>
        {
            await _unitOfWork.AssetHistory.AddAsync(collectedHistory, ct);

            if (request.HasDamage)
            {
                var damageHistory = new AssetHistory
                {
                    AssetId = assignment.AssetId,
                    EventType = AssetHistoryEventType.DamageReported,
                    Description = string.Format(
                        AppMessages.HistoryDamageReported,
                        actorName,
                        assignment.DamageNotes),
                    EmployeeId = assignment.EmployeeId,
                    AssignmentId = assignment.Id,
                    PerformedByUserId = actorId,
                    EventOn = returnedOn.AddSeconds(1)
                };

                await _unitOfWork.AssetHistory.AddAsync(damageHistory, ct);
            }

            await _unitOfWork.SaveChangesAsync(ct);
        }, cancellationToken);

        _logger.LogInformation(
            "Assignment {AssignmentId} for Asset {AssetId} ({AssetTag}) collected by User {UserId}. Condition: {Condition}, HasDamage: {HasDamage}, NewStatus: {Status}.",
            assignment.Id,
            assignment.AssetId,
            assignment.Asset.AssetTag,
            actorId,
            request.ConditionAtReturn,
            request.HasDamage,
            assignment.Asset.Status);

        var updated = await _unitOfWork.Assignments.GetByIdWithDetailsAsync(assignment.Id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.AssignmentNotFound);

        return _mapper.Map<AssetAssignmentDto>(updated);
    }

    #endregion

    #region Private Methods

    private static DateTime NormalizeUtcDateTime(DateTime? input, DateTime fallbackUtc)
    {
        if (!input.HasValue)
        {
            return fallbackUtc;
        }

        return input.Value.Kind == DateTimeKind.Unspecified
            ? DateTime.SpecifyKind(input.Value, DateTimeKind.Utc)
            : input.Value.ToUniversalTime();
    }

    private static void ValidateDamageRules(ReturnAssetDto request)
    {
        if (!request.HasDamage)
        {
            return;
        }

        if (string.IsNullOrWhiteSpace(request.DamageNotes))
        {
            throw new BusinessRuleException(AppMessages.DamageNotesRequired);
        }

        if (request.ConditionAtReturn is AssetCondition.New or AssetCondition.Good)
        {
            throw new BusinessRuleException(AppMessages.DamagedConditionCannotBeGood);
        }
    }

    private static AssetStatus DetermineStatusAfterReturn(AssetCondition conditionAtReturn)
    {
        return conditionAtReturn is AssetCondition.New or AssetCondition.Good
            ? AssetStatus.Available
            : AssetStatus.UnderRepair;
    }

    private async Task<(int UserId, string FullName)> GetActorInfoAsync(CancellationToken cancellationToken)
    {
        var userId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException(AppMessages.UnauthorizedError);

        if (!string.IsNullOrWhiteSpace(_currentUserService.FullName))
        {
            return (userId, _currentUserService.FullName);
        }

        var user = await _unitOfWork.Users.GetByIdAsync(userId, cancellationToken)
            ?? throw new NotFoundException(AppMessages.UserNotFound);

        return (user.Id, user.FullName);
    }

    #endregion
}
