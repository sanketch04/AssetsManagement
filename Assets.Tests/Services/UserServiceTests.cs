using Assets.Common.Exceptions;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Users;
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
/// Unit tests verifying strict SuperAdmin-only user management and last-SuperAdmin guards.
/// </summary>
public sealed class UserServiceTests
{
    #region Fields

    private readonly FakeUnitOfWork _unitOfWork;
    private readonly FakeCurrentUserService _currentUser;
    private readonly UserService _service;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a fresh fixture for each test case.
    /// </summary>
    public UserServiceTests()
    {
        _unitOfWork = new FakeUnitOfWork();
        _currentUser = new FakeCurrentUserService { UserId = 1, Role = UserRole.SuperAdmin };

        var mapper = new MapperConfiguration(cfg => cfg.AddProfile<UserProfile>()).CreateMapper();
        _service = new UserService(
            _unitOfWork,
            _currentUser,
            mapper,
            NullLogger<UserService>.Instance);

        _unitOfWork.FakeUsers.Items.Add(new User
        {
            Id = 1,
            FullName = "Root SuperAdmin",
            Email = "superadmin@company.local",
            Role = UserRole.SuperAdmin,
            IsActive = true
        });

        _unitOfWork.FakeUsers.Items.Add(new User
        {
            Id = 2,
            FullName = "Sample Admin",
            Email = "admin@company.local",
            Role = UserRole.Admin,
            IsActive = true
        });
    }

    #endregion

    #region Public Methods

    [Fact]
    public async Task CreateAsync_WhenCallerIsAdmin_ThrowsForbiddenOperationException()
    {
        _currentUser.UserId = 2;
        _currentUser.Role = UserRole.Admin;

        await Assert.ThrowsAsync<ForbiddenOperationException>(() => _service.CreateAsync(new CreateUserDto
        {
            FullName = "Another Admin",
            Email = "another@company.local",
            Password = "Password@123!",
            Role = UserRole.Admin
        }));
    }

    [Fact]
    public async Task UpdateAsync_WhenAdminEditsSelf_ThrowsForbiddenOperationException()
    {
        _currentUser.UserId = 2;
        _currentUser.Role = UserRole.Admin;

        await Assert.ThrowsAsync<ForbiddenOperationException>(() => _service.UpdateAsync(2, new UpdateUserDto
        {
            FullName = "Self Edited",
            Role = UserRole.Admin,
            IsActive = true
        }));
    }

    [Fact]
    public async Task GetPagedAsync_WhenCallerIsAdmin_ThrowsForbiddenOperationException()
    {
        _currentUser.UserId = 2;
        _currentUser.Role = UserRole.Admin;

        await Assert.ThrowsAsync<ForbiddenOperationException>(() => _service.GetPagedAsync(new PagedRequest()));
    }

    [Fact]
    public async Task CreateAsync_WhenRoleIsSuperAdmin_ThrowsBusinessRuleException()
    {
        await Assert.ThrowsAsync<BusinessRuleException>(() => _service.CreateAsync(new CreateUserDto
        {
            FullName = "Second SuperAdmin",
            Email = "second.sa@company.local",
            Password = "Password@123!",
            Role = UserRole.SuperAdmin
        }));
    }

    [Fact]
    public async Task DeactivateAsync_WhenLastActiveSuperAdmin_ThrowsBusinessRuleException()
    {
        await Assert.ThrowsAsync<BusinessRuleException>(() => _service.DeactivateAsync(1));
    }

    [Fact]
    public async Task UpdateAsync_WhenDemotingLastActiveSuperAdmin_ThrowsBusinessRuleException()
    {
        await Assert.ThrowsAsync<BusinessRuleException>(() => _service.UpdateAsync(1, new UpdateUserDto
        {
            FullName = "Root SuperAdmin",
            Role = UserRole.Admin,
            IsActive = true
        }));
    }

    #endregion
}
