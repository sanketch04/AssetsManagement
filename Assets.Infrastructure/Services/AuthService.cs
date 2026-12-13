using Assets.Common.Constants;
using Assets.Common.Exceptions;
using Assets.Common.Helpers;
using Assets.Domain.Dtos.Auth;
using Assets.Domain.Interfaces.Repositories;
using Assets.Domain.Interfaces.Services;
using AutoMapper;
using Microsoft.Extensions.Logging;

namespace Assets.Infrastructure.Services;

/// <summary>
/// Implements authentication, credential verification, and current-user profile retrieval.
/// </summary>
public sealed class AuthService : IAuthService
{
    #region Fields

    private readonly IUnitOfWork _unitOfWork;
    private readonly IJwtTokenGenerator _jwtTokenGenerator;
    private readonly ICurrentUserService _currentUserService;
    private readonly IClock _clock;
    private readonly IMapper _mapper;
    private readonly ILogger<AuthService> _logger;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="AuthService"/>.
    /// </summary>
    public AuthService(
        IUnitOfWork unitOfWork,
        IJwtTokenGenerator jwtTokenGenerator,
        ICurrentUserService currentUserService,
        IClock clock,
        IMapper mapper,
        ILogger<AuthService> logger)
    {
        _unitOfWork = unitOfWork;
        _jwtTokenGenerator = jwtTokenGenerator;
        _currentUserService = currentUserService;
        _clock = clock;
        _mapper = mapper;
        _logger = logger;
    }

    #endregion

    #region Public Methods

    /// <inheritdoc />
    public async Task<AuthResponseDto> LoginAsync(LoginRequestDto request, CancellationToken cancellationToken = default)
    {
        var user = await _unitOfWork.Users.GetByEmailForUpdateAsync(request.Email, cancellationToken);

        if (user is null || !user.IsActive || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            _logger.LogWarning("Failed login attempt for email {Email}", request.Email.Trim().ToLowerInvariant());
            throw new UnauthorizedAccessException(AppMessages.InvalidCredentials);
        }

        user.LastLoginOn = _clock.UtcNow;
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        var (token, expiresAtUtc) = _jwtTokenGenerator.GenerateToken(user);

        _logger.LogInformation("User {UserId} ({Role}) authenticated successfully.", user.Id, user.Role);

        return new AuthResponseDto
        {
            Token = token,
            ExpiresAtUtc = expiresAtUtc,
            User = _mapper.Map<CurrentUserDto>(user)
        };
    }

    /// <inheritdoc />
    public async Task<CurrentUserDto> GetCurrentUserAsync(CancellationToken cancellationToken = default)
    {
        var userId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException(AppMessages.UnauthorizedError);

        var user = await _unitOfWork.Users.GetByIdAsync(userId, cancellationToken)
            ?? throw new NotFoundException(AppMessages.UserNotFound);

        if (!user.IsActive)
        {
            throw new ForbiddenOperationException(AppMessages.ForbiddenError);
        }

        return _mapper.Map<CurrentUserDto>(user);
    }

    #endregion
}
