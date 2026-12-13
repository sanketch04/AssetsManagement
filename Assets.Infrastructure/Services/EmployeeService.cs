using Assets.Common.Constants;
using Assets.Common.Exceptions;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Employees;
using Assets.Domain.Entities;
using Assets.Domain.Interfaces.Repositories;
using Assets.Domain.Interfaces.Services;
using AutoMapper;
using Microsoft.Extensions.Logging;

namespace Assets.Infrastructure.Services;

public sealed class EmployeeService : IEmployeeService
{
    #region Fields

    private const int AutocompleteLimit = 10;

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
            CurrentlyHeld = currentlyHeld,
            PastAssets = pastAssets
        };
    }

    public async Task<EmployeeDto> CreateAsync(CreateEmployeeDto request, CancellationToken cancellationToken = default)
    {
        var code = request.EmployeeCode.Trim().ToUpperInvariant();
        var email = request.Email.Trim().ToLowerInvariant();

        await EnsureUniqueCodeAndEmailAsync(code, email, null, cancellationToken);

        var employee = _mapper.Map<Employee>(request);
        employee.Phone = string.IsNullOrWhiteSpace(request.Phone) ? null : request.Phone.Trim();
        employee.Department = request.Department.Trim();
        employee.Designation = request.Designation.Trim();

        await _unitOfWork.Employees.AddAsync(employee, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Employee {EmployeeId} ({EmployeeCode}) created.", employee.Id, employee.EmployeeCode);
        return await BuildEmployeeDtoAsync(employee, cancellationToken);
    }

    public async Task<EmployeeDto> UpdateAsync(int id, UpdateEmployeeDto request, CancellationToken cancellationToken = default)
    {
        var employee = await _unitOfWork.Employees.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.EmployeeNotFound);

        var code = request.EmployeeCode.Trim().ToUpperInvariant();
        var email = request.Email.Trim().ToLowerInvariant();

        await EnsureUniqueCodeAndEmailAsync(code, email, id, cancellationToken);

        if (!request.IsActive && employee.IsActive &&
            await _unitOfWork.Employees.HasActiveAssignmentsAsync(id, cancellationToken))
        {
            throw new BusinessRuleException(AppMessages.CannotDeactivateEmployeeWithActiveAssets);
        }

        employee.EmployeeCode = code;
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

    private async Task EnsureUniqueCodeAndEmailAsync(
        string code,
        string email,
        int? excludeId,
        CancellationToken cancellationToken)
    {
        if (await _unitOfWork.Employees.EmployeeCodeExistsAsync(code, excludeId, cancellationToken))
        {
            throw new ConflictException(AppMessages.EmployeeCodeExists);
        }

        if (await _unitOfWork.Employees.EmailExistsAsync(email, excludeId, cancellationToken))
        {
            throw new ConflictException(AppMessages.EmployeeEmailExists);
        }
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
            SerialNumber = assignment.Asset.SerialNumber,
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
