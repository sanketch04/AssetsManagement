using Assets.Common.Constants;
using Assets.Common.Exceptions;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Employees;
using Assets.Domain.Entities;
using Assets.Domain.Interfaces.Repositories;
using Assets.Domain.Interfaces.Services;
using AutoMapper;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Assets.Infrastructure.Services;

public sealed class EmployeeService : IEmployeeService
{
    #region Fields

    private const int AutocompleteLimit = 10;
    private const int MaxCodeRetries = 3;

    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;
    private readonly ILogger<EmployeeService> _logger;

    #endregion

    #region Constructor

    public EmployeeService(
        IUnitOfWork unitOfWork,
        IMapper mapper,
        ILogger<EmployeeService> logger)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
        _logger = logger;
    }

    #endregion

    #region Public Methods

    public Task<PagedResult<EmployeeDto>> GetPagedAsync(
        PagedRequest request,
        string? department,
        bool? isActive,
        CancellationToken cancellationToken = default)
    {
        return _unitOfWork.Employees.GetPagedAsync(request, department, isActive, cancellationToken);
    }

    public Task<IReadOnlyList<EmployeeLookupDto>> SearchActiveAsync(
        string query,
        CancellationToken cancellationToken = default)
    {
        return _unitOfWork.Employees.SearchActiveAsync(query, AutocompleteLimit, cancellationToken);
    }

    public Task<IReadOnlyList<EmployeeLookupDto>> GetActiveDropdownAsync(CancellationToken cancellationToken = default)
    {
        return _unitOfWork.Employees.GetActiveDropdownAsync(cancellationToken);
    }

    public async Task<EmployeeDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var employee = await _unitOfWork.Employees.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.EmployeeNotFound);

        return await BuildEmployeeDtoAsync(employee, cancellationToken);
    }

    public async Task<EmployeeAssetOverviewDto> GetEmployeeAssetsAsync(int id, CancellationToken cancellationToken = default)
    {
        var employee = await _unitOfWork.Employees.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.EmployeeNotFound);

        var assignments = await _unitOfWork.Assignments.GetByEmployeeIdAsync(id, cancellationToken);
        var mappedItems = assignments.Select(MapAssignmentItem).ToList();

        var currentlyHeld = mappedItems.Where(a => a.ReturnedOn is null).ToList();
        var pastAssets = mappedItems.Where(a => a.ReturnedOn is not null).ToList();

        var employeeDto = _mapper.Map<EmployeeDto>(employee);
        employeeDto.ActiveAssetsCount = currentlyHeld.Count;

        return new EmployeeAssetOverviewDto
        {
            Employee = employeeDto,
            TotalCurrentAssetsCost = currentlyHeld.Sum(a => a.Cost),
            CurrentlyHeld = currentlyHeld,
            PastAssets = pastAssets
        };
    }

    public async Task<EmployeeDto> CreateAsync(CreateEmployeeDto request, CancellationToken cancellationToken = default)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        if (await _unitOfWork.Employees.EmailExistsAsync(email, null, cancellationToken))
        {
            throw new ConflictException(AppMessages.EmployeeEmailExists);
        }

        var created = await InsertEmployeeWithRetryAsync(request, cancellationToken);
        return await BuildEmployeeDtoAsync(created, cancellationToken);
    }

    public async Task<EmployeeDto> UpdateAsync(int id, UpdateEmployeeDto request, CancellationToken cancellationToken = default)
    {
        var employee = await _unitOfWork.Employees.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.EmployeeNotFound);

        var email = request.Email.Trim().ToLowerInvariant();
        if (await _unitOfWork.Employees.EmailExistsAsync(email, id, cancellationToken))
        {
            throw new ConflictException(AppMessages.EmployeeEmailExists);
        }

        if (!request.IsActive && employee.IsActive &&
            await _unitOfWork.Employees.HasActiveAssignmentsAsync(id, cancellationToken))
        {
            throw new BusinessRuleException(AppMessages.CannotDeactivateEmployeeWithActiveAssets);
        }

        employee.FullName = request.FullName.Trim();
        employee.Email = email;
        employee.Phone = string.IsNullOrWhiteSpace(request.Phone) ? null : request.Phone.Trim();
        employee.Department = request.Department.Trim();
        employee.Designation = request.Designation.Trim();
        employee.IsActive = request.IsActive;

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Employee {EmployeeId} ({EmployeeCode}) updated.", employee.Id, employee.EmployeeCode);
        return await BuildEmployeeDtoAsync(employee, cancellationToken);
    }

    public async Task DeactivateAsync(int id, CancellationToken cancellationToken = default)
    {
        var employee = await _unitOfWork.Employees.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.EmployeeNotFound);

        if (await _unitOfWork.Employees.HasActiveAssignmentsAsync(id, cancellationToken))
        {
            throw new BusinessRuleException(AppMessages.CannotDeactivateEmployeeWithActiveAssets);
        }

        employee.IsActive = false;
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Employee {EmployeeId} ({EmployeeCode}) deactivated.", employee.Id, employee.EmployeeCode);
    }

    #endregion

    #region Private Methods

    private async Task<Employee> InsertEmployeeWithRetryAsync(
        CreateEmployeeDto request,
        CancellationToken cancellationToken)
    {
        for (var attempt = 1; attempt <= MaxCodeRetries; attempt++)
        {
            var employee = _mapper.Map<Employee>(request);
            employee.EmployeeCode = await _unitOfWork.Employees.GenerateNextEmployeeCodeAsync(cancellationToken);
            employee.Phone = string.IsNullOrWhiteSpace(request.Phone) ? null : request.Phone.Trim();
            employee.Department = request.Department.Trim();
            employee.Designation = request.Designation.Trim();

            try
            {
                await _unitOfWork.Employees.AddAsync(employee, cancellationToken);
                await _unitOfWork.SaveChangesAsync(cancellationToken);

                _logger.LogInformation("Employee {EmployeeId} ({EmployeeCode}) created.", employee.Id, employee.EmployeeCode);
                return employee;
            }
            catch (DbUpdateException) when (attempt < MaxCodeRetries)
            {
                // Clear failed tracked entities and retry code generation if a concurrent insert claimed the same code.
                _unitOfWork.ClearTracker();
                _logger.LogWarning("Concurrent employee code collision on attempt {Attempt}.", attempt);
            }
        }

        throw new ConflictException(AppMessages.EmployeeCodeRetryExhausted);
    }

    private async Task<EmployeeDto> BuildEmployeeDtoAsync(Employee employee, CancellationToken cancellationToken)
    {
        var dto = _mapper.Map<EmployeeDto>(employee);
        dto.ActiveAssetsCount = await _unitOfWork.Employees.GetActiveAssignmentsCountAsync(employee.Id, cancellationToken);
        return dto;
    }

    private static EmployeeAssetItemDto MapAssignmentItem(AssetAssignment assignment)
    {
        return new EmployeeAssetItemDto
        {
            AssignmentId = assignment.Id,
            AssetId = assignment.AssetId,
            AssetTag = assignment.Asset.AssetTag,
            AssetName = assignment.Asset.Name,
            Brand = assignment.Asset.Brand,
            Model = assignment.Asset.Model,
            CategoryName = assignment.Asset.Category.Name,
            IsClientAsset = assignment.Asset.IsClientAsset,
            ClientName = assignment.Asset.Client?.Name,
            SerialNumber = assignment.Asset.SerialNumber,
            Cost = assignment.Asset.Cost,
            AssignedOn = assignment.AssignedOn,
            ReturnedOn = assignment.ReturnedOn,
            ConditionAtIssue = assignment.ConditionAtIssue,
            ConditionAtReturn = assignment.ConditionAtReturn,
            HasDamage = assignment.HasDamage,
            DamageNotes = assignment.DamageNotes
        };
    }

    #endregion
}
