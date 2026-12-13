using Assets.Common.Exceptions;
using Assets.Domain.Dtos.Assignments;
using Assets.Domain.Entities;
using Assets.Domain.Enums;
using Assets.Domain.Mappings;
using Assets.Infrastructure.Services;
using Assets.Tests.Fakes;
using AutoMapper;
using Microsoft.Extensions.Logging.Abstractions;
using Xunit;

namespace Assets.Tests.Services;

/// <summary>
/// Unit tests verifying assignment, return, damage, and timeline history business rules.
/// </summary>
public sealed class AssignmentServiceTests
{
    #region Fields

    private readonly FakeUnitOfWork _unitOfWork;
    private readonly FakeCurrentUserService _currentUser;
    private readonly FakeClock _clock;
    private readonly AssignmentService _service;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a fresh test fixture for each test case.
    /// </summary>
    public AssignmentServiceTests()
    {
        _unitOfWork = new FakeUnitOfWork();
        _currentUser = new FakeCurrentUserService { UserId = 1, FullName = "Sneha Kulkarni", Role = UserRole.Admin };
        _clock = new FakeClock();

        var mapper = new MapperConfiguration(cfg => cfg.AddProfile<AssignmentProfile>()).CreateMapper();
        _service = new AssignmentService(
            _unitOfWork,
            _currentUser,
            _clock,
            mapper,
            NullLogger<AssignmentService>.Instance);

        SeedBaseRecords();
    }

    #endregion

    #region Public Methods

    [Fact]
    public async Task AssignAsync_WhenAssetAvailableAndEmployeeActive_AssignsAssetAndLogsHistory()
    {
        var result = await _service.AssignAsync(new AssignAssetDto
        {
            AssetId = 1,
            EmployeeId = 1,
            ConditionAtIssue = AssetCondition.New,
            Remarks = "Sprint issue"
        });

        Assert.True(result.IsActive);
        Assert.Equal(AssetStatus.Assigned, _unitOfWork.FakeAssets.Items[0].Status);
        Assert.Single(_unitOfWork.FakeAssetHistory.Items);
        Assert.Equal(AssetHistoryEventType.Assigned, _unitOfWork.FakeAssetHistory.Items[0].EventType);
        Assert.Equal(1, result.AssignedByUserId);
    }

    [Fact]
    public async Task AssignAsync_WhenAssetNotAvailable_ThrowsBusinessRuleException()
    {
        _unitOfWork.FakeAssets.Items[0].Status = AssetStatus.UnderRepair;

        await Assert.ThrowsAsync<BusinessRuleException>(() => _service.AssignAsync(new AssignAssetDto
        {
            AssetId = 1,
            EmployeeId = 1,
            ConditionAtIssue = AssetCondition.Good
        }));
    }

    [Fact]
    public async Task AssignAsync_WhenEmployeeInactive_ThrowsBusinessRuleException()
    {
        _unitOfWork.FakeEmployees.Items[0].IsActive = false;

        await Assert.ThrowsAsync<BusinessRuleException>(() => _service.AssignAsync(new AssignAssetDto
        {
            AssetId = 1,
            EmployeeId = 1,
            ConditionAtIssue = AssetCondition.Good
        }));
    }

    [Fact]
    public async Task AssignAsync_WhenAssignedOnInFuture_ThrowsBusinessRuleException()
    {
        await Assert.ThrowsAsync<BusinessRuleException>(() => _service.AssignAsync(new AssignAssetDto
        {
            AssetId = 1,
            EmployeeId = 1,
            AssignedOn = _clock.UtcNow.AddDays(1),
            ConditionAtIssue = AssetCondition.Good
        }));
    }

    [Fact]
    public async Task ReturnAsync_WithoutDamage_SetsAssetAvailableAndLogsCollected()
    {
        var assigned = await _service.AssignAsync(new AssignAssetDto
        {
            AssetId = 1,
            EmployeeId = 1,
            ConditionAtIssue = AssetCondition.Good
        });

        _clock.UtcNow = _clock.UtcNow.AddDays(5);

        var returned = await _service.ReturnAsync(assigned.Id, new ReturnAssetDto
        {
            ConditionAtReturn = AssetCondition.Good,
            HasDamage = false,
            Remarks = "Clean return"
        });

        Assert.False(returned.IsActive);
        Assert.Equal(AssetStatus.Available, _unitOfWork.FakeAssets.Items[0].Status);
        Assert.Equal(AssetCondition.Good, _unitOfWork.FakeAssets.Items[0].CurrentCondition);
        Assert.Equal(2, _unitOfWork.FakeAssetHistory.Items.Count);
        Assert.Equal(AssetHistoryEventType.Collected, _unitOfWork.FakeAssetHistory.Items[1].EventType);
    }

    [Fact]
    public async Task ReturnAsync_WithDamage_SetsUnderRepairAndLogsDamageReported()
    {
        var assigned = await _service.AssignAsync(new AssignAssetDto
        {
            AssetId = 1,
            EmployeeId = 1,
            ConditionAtIssue = AssetCondition.Good
        });

        _clock.UtcNow = _clock.UtcNow.AddDays(3);

        var returned = await _service.ReturnAsync(assigned.Id, new ReturnAssetDto
        {
            ConditionAtReturn = AssetCondition.MinorDamage,
            HasDamage = true,
            DamageNotes = "Cracked bezel"
        });

        Assert.False(returned.IsActive);
        Assert.Equal(AssetStatus.UnderRepair, _unitOfWork.FakeAssets.Items[0].Status);
        Assert.Equal(AssetCondition.MinorDamage, _unitOfWork.FakeAssets.Items[0].CurrentCondition);
        Assert.Equal(3, _unitOfWork.FakeAssetHistory.Items.Count);
        Assert.Equal(AssetHistoryEventType.DamageReported, _unitOfWork.FakeAssetHistory.Items[2].EventType);
    }

    [Fact]
    public async Task ReturnAsync_WithDamageAndGoodCondition_ThrowsBusinessRuleException()
    {
        var assigned = await _service.AssignAsync(new AssignAssetDto
        {
            AssetId = 1,
            EmployeeId = 1,
            ConditionAtIssue = AssetCondition.Good
        });

        _clock.UtcNow = _clock.UtcNow.AddDays(1);

        await Assert.ThrowsAsync<BusinessRuleException>(() => _service.ReturnAsync(assigned.Id, new ReturnAssetDto
        {
            ConditionAtReturn = AssetCondition.Good,
            HasDamage = true,
            DamageNotes = "Scratch"
        }));
    }

    [Fact]
    public async Task ReturnAsync_WithDamageAndMissingNotes_ThrowsBusinessRuleException()
    {
        var assigned = await _service.AssignAsync(new AssignAssetDto
        {
            AssetId = 1,
            EmployeeId = 1,
            ConditionAtIssue = AssetCondition.Good
        });

        _clock.UtcNow = _clock.UtcNow.AddDays(1);

        await Assert.ThrowsAsync<BusinessRuleException>(() => _service.ReturnAsync(assigned.Id, new ReturnAssetDto
        {
            ConditionAtReturn = AssetCondition.Damaged,
            HasDamage = true,
            DamageNotes = "   "
        }));
    }

    [Fact]
    public async Task ReturnAsync_WhenReturnedBeforeAssigned_ThrowsBusinessRuleException()
    {
        var assigned = await _service.AssignAsync(new AssignAssetDto
        {
            AssetId = 1,
            EmployeeId = 1,
            ConditionAtIssue = AssetCondition.Good
        });

        await Assert.ThrowsAsync<BusinessRuleException>(() => _service.ReturnAsync(assigned.Id, new ReturnAssetDto
        {
            ReturnedOn = _clock.UtcNow.AddHours(-2),
            ConditionAtReturn = AssetCondition.Good,
            HasDamage = false
        }));
    }

    #endregion

    #region Private Methods

    private void SeedBaseRecords()
    {
        _unitOfWork.FakeUsers.Items.Add(new User
        {
            Id = 1,
            FullName = "Sneha Kulkarni",
            Email = "sneha@company.local",
            Role = UserRole.Admin,
            IsActive = true
        });

        var category = new Category
        {
            Id = 1,
            Name = "Laptop",
            Code = "LAP",
            RequiresSerialNumber = true,
            IsActive = true
        };

        _unitOfWork.FakeAssets.Items.Add(new Asset
        {
            Id = 1,
            AssetTag = "AST-LAP-00001",
            Name = "Dell XPS 15",
            Brand = "Dell",
            Model = "XPS 15",
            CategoryId = 1,
            Category = category,
            Status = AssetStatus.Available,
            CurrentCondition = AssetCondition.New
        });

        _unitOfWork.FakeEmployees.Items.Add(new Employee
        {
            Id = 1,
            EmployeeCode = "EMP-001",
            FullName = "Rahul Patil",
            Email = "rahul@company.local",
            Department = "Engineering",
            Designation = "Senior Engineer",
            IsActive = true
        });
    }

    #endregion
}
