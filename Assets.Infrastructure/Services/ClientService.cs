using Assets.Common.Constants;
using Assets.Common.Exceptions;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Clients;
using Assets.Domain.Entities;
using Assets.Domain.Interfaces.Repositories;
using Assets.Domain.Interfaces.Services;
using AutoMapper;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Assets.Infrastructure.Services;

public sealed class ClientService : IClientService
{
    #region Fields

    private const int MaxCodeRetries = 3;

    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;
    private readonly ILogger<ClientService> _logger;

    #endregion

    #region Constructor

    public ClientService(
        IUnitOfWork unitOfWork,
        IMapper mapper,
        ILogger<ClientService> logger)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
        _logger = logger;
    }

    #endregion

    #region Public Methods

    public Task<PagedResult<ClientListDto>> GetPagedAsync(
        PagedRequest request,
        bool? isActive,
        CancellationToken cancellationToken = default)
    {
        return _unitOfWork.Clients.GetPagedAsync(request, isActive, cancellationToken);
    }

    public Task<IReadOnlyList<ClientLookupDto>> GetActiveDropdownAsync(CancellationToken cancellationToken = default)
    {
        return _unitOfWork.Clients.GetActiveDropdownAsync(cancellationToken);
    }

    public async Task<ClientDetailDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        return await _unitOfWork.Clients.GetDetailByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.ClientNotFound);
    }

    public async Task<ClientDetailDto> CreateAsync(CreateClientDto request, CancellationToken cancellationToken = default)
    {
        var name = request.Name.Trim();
        if (await _unitOfWork.Clients.NameExistsAsync(name, null, cancellationToken))
        {
            throw new ConflictException(AppMessages.ClientNameExists);
        }

        var created = await InsertClientWithRetryAsync(request, cancellationToken);
        return await GetByIdAsync(created.Id, cancellationToken);
    }

    public async Task<ClientDetailDto> UpdateAsync(int id, UpdateClientDto request, CancellationToken cancellationToken = default)
    {
        var client = await _unitOfWork.Clients.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.ClientNotFound);

        var name = request.Name.Trim();
        if (await _unitOfWork.Clients.NameExistsAsync(name, id, cancellationToken))
        {
            throw new ConflictException(AppMessages.ClientNameExists);
        }

        if (!request.IsActive && client.IsActive &&
            await _unitOfWork.Clients.HasAssignedAssetsAsync(id, cancellationToken))
        {
            throw new BusinessRuleException(AppMessages.CannotDeactivateClientWithActiveAssets);
        }

        ApplyUpdateFields(client, request, name);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Client {ClientId} ({ClientCode}) updated.", client.Id, client.Code);
        return await GetByIdAsync(client.Id, cancellationToken);
    }

    public async Task DeactivateAsync(int id, CancellationToken cancellationToken = default)
    {
        var client = await _unitOfWork.Clients.GetByIdForUpdateAsync(id, cancellationToken)
            ?? throw new NotFoundException(AppMessages.ClientNotFound);

        if (await _unitOfWork.Clients.HasAssignedAssetsAsync(id, cancellationToken))
        {
            throw new BusinessRuleException(AppMessages.CannotDeactivateClientWithActiveAssets);
        }

        client.IsActive = false;
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Client {ClientId} ({ClientCode}) deactivated.", client.Id, client.Code);
    }

    #endregion

    #region Private Methods

    private async Task<Client> InsertClientWithRetryAsync(
        CreateClientDto request,
        CancellationToken cancellationToken)
    {
        for (var attempt = 1; attempt <= MaxCodeRetries; attempt++)
        {
            var client = _mapper.Map<Client>(request);
            client.Code = await _unitOfWork.Clients.GenerateNextClientCodeAsync(cancellationToken);

            try
            {
                await _unitOfWork.Clients.AddAsync(client, cancellationToken);
                await _unitOfWork.SaveChangesAsync(cancellationToken);

                _logger.LogInformation("Client {ClientId} ({ClientCode}) created.", client.Id, client.Code);
                return client;
            }
            catch (DbUpdateException) when (attempt < MaxCodeRetries)
            {
                // Clear failed tracked entities and retry code generation if a concurrent insert claimed the same code.
                _unitOfWork.ClearTracker();
                _logger.LogWarning("Concurrent client code collision on attempt {Attempt}.", attempt);
            }
        }

        throw new ConflictException(AppMessages.ClientCodeRetryExhausted);
    }

    private static void ApplyUpdateFields(Client client, UpdateClientDto request, string normalizedName)
    {
        client.Name = normalizedName;
        client.ContactPersonName = request.ContactPersonName.Trim();
        client.ContactEmail = request.ContactEmail.Trim().ToLowerInvariant();
        client.ContactPhone = request.ContactPhone.Trim();
        client.Address = string.IsNullOrWhiteSpace(request.Address) ? null : request.Address.Trim();
        client.Notes = string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim();
        client.IsActive = request.IsActive;
    }

    #endregion
}
