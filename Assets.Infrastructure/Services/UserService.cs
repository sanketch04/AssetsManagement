using Assets.Common.Constants;
using Assets.Common.Exceptions;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Users;
using Assets.Domain.Entities;
using Assets.Domain.Enums;
using Assets.Domain.Interfaces.Repositories;
using Assets.Domain.Interfaces.Services;
using AutoMapper;
using Microsoft.Extensions.Logging;

namespace Assets.Infrastructure.Services;

/// <summary>
/// Manages system administrator accounts with strict SuperAdmin-only enforcement.
/// </summary>
public sealed class UserService : IUserService
{
    #region Fields

    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUserService _currentUserService;
    private readonly IMapper _mapper;
    private readonly ILogger<UserService> _logger;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="UserService"/>.
    /// </summary>
    public UserService(
        IUnitOfWork unitOfWork,
        ICurrentUserService currentUserService,
        IMapper mapper,
        ILogger<UserService> logger)
    {
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
        _mapper = mapper;
        _logger = logger;
    }

    #endregion

    #region Public Methods

    /// <inheritdoc />
    public async Task<PagedResult<UserDto>> GetPagedAsync(PagedRequest request, CancellationToken cancellationToken = default)
    {
        EnsureSuperAdmin();

        var pagedUsers = await _unitOfWork.Users.GetPagedAsync(request, cancellationToken);
        var mapped = _mapper.Map<IReadOnlyList<UserDto>>(pagedUsers.Items);

        return new PagedResult<UserDto>(mapped, pagedUsers.TotalCount, pagedUsers.Page, pagedUsers.PageSize);
    }

    /// <inheritdoc />
    public async Task<UserDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        EnsureSuperAdmin();

        var user = await _unitOfWork.Users.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.UserNotFound);

        return _mapper.Map<UserDto>(user);
    }

    /// <inheritdoc />
    public async Task<UserDto> CreateAsync(CreateUserDto request, CancellationToken cancellationToken = default)
    {
        EnsureSuperAdmin();

        if (request.Role == UserRole.SuperAdmin)
        {
            throw new BusinessRuleException(AppMessages.CannotCreateSuperAdmin);
        }

        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        if (await _unitOfWork.Users.GetByEmailAsync(normalizedEmail, cancellationToken) is not null)
        {
            throw new ConflictException(AppMessages.UserEmailExists);
        }

        var user = new User
        {
            FullName = request.FullName.Trim(),
            Email = normalizedEmail,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Role = UserRole.Admin,
            IsActive = true
        };

        await _unitOfWork.Users.AddAsync(user, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation(
            "User {NewUserId} created with role {Role} by SuperAdmin {ActorUserId}.",
            user.Id,
            user.Role,
            _currentUserService.UserId);

        return _mapper.Map<UserDto>(user);
    }

    /// <inheritdoc />
    public async Task<UserDto> UpdateAsync(int id, UpdateUserDto request, CancellationToken cancellationToken = default)
    {
        EnsureSuperAdmin();

        var user = await _unitOfWork.Users.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.UserNotFound);

        if (user.Role != UserRole.SuperAdmin && request.Role == UserRole.SuperAdmin)
        {
            throw new BusinessRuleException(AppMessages.CannotCreateSuperAdmin);
        }

        var wouldRemoveActiveSuperAdmin =
            user.Role == UserRole.SuperAdmin &&
            user.IsActive &&
            (request.Role != UserRole.SuperAdmin || !request.IsActive);

        if (wouldRemoveActiveSuperAdmin)
        {
            await EnsureAnotherActiveSuperAdminExistsAsync(cancellationToken);
        }

        var previousRole = user.Role;
        var previousStatus = user.IsActive;

        user.FullName = request.FullName.Trim();
        user.Role = request.Role;
        user.IsActive = request.IsActive;

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        if (previousRole != user.Role || previousStatus != user.IsActive)
        {
            _logger.LogInformation(
                "User {UserId} updated by SuperAdmin {ActorUserId}: Role {OldRole}->{NewRole}, Active {OldActive}->{NewActive}.",
                user.Id,
                _currentUserService.UserId,
                previousRole,
                user.Role,
                previousStatus,
                user.IsActive);
        }

        return _mapper.Map<UserDto>(user);
    }

    /// <inheritdoc />
    public async Task DeactivateAsync(int id, CancellationToken cancellationToken = default)
    {
        EnsureSuperAdmin();

        var user = await _unitOfWork.Users.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.UserNotFound);

        if (user.Role == UserRole.SuperAdmin && user.IsActive)
        {
            await EnsureAnotherActiveSuperAdminExistsAsync(cancellationToken);
        }

        user.IsActive = false;
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation(
            "User {UserId} deactivated by SuperAdmin {ActorUserId}.",
            user.Id,
            _currentUserService.UserId);
    }

    /// <inheritdoc />
    public async Task ResetPasswordAsync(int id, ResetPasswordDto request, CancellationToken cancellationToken = default)
    {
        EnsureSuperAdmin();

        var user = await _unitOfWork.Users.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.UserNotFound);

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation(
            "Password reset for user {UserId} by SuperAdmin {ActorUserId}.",
            user.Id,
            _currentUserService.UserId);
    }

    #endregion

    #region Private Methods

    private void EnsureSuperAdmin()
    {
        if (!_currentUserService.IsSuperAdmin)
        {
            throw new ForbiddenOperationException(AppMessages.OnlySuperAdminCanManageUsers);
        }
    }

    private async Task EnsureAnotherActiveSuperAdminExistsAsync(CancellationToken cancellationToken)
    {
        var activeCount = await _unitOfWork.Users.CountActiveSuperAdminsAsync(cancellationToken);
        if (activeCount <= 1)
        {
            throw new BusinessRuleException(AppMessages.CannotDeactivateLastSuperAdmin);
        }
    }

    #endregion
}
