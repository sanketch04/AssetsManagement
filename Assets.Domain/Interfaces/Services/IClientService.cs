using Assets.Common.Responses;
using Assets.Domain.Dtos.Clients;

namespace Assets.Domain.Interfaces.Services;

public interface IClientService
{
    #region Public Methods

    /// <summary>Returns a paginated, searchable list of clients.</summary>
    Task<PagedResult<ClientListDto>> GetPagedAsync(
        PagedRequest request,
        bool? isActive,
        CancellationToken cancellationToken = default);

    /// <summary>Returns all active clients ordered by name for dropdown selection.</summary>
    Task<IReadOnlyList<ClientLookupDto>> GetActiveDropdownAsync(CancellationToken cancellationToken = default);

    /// <summary>Retrieves detailed information and asset counts for a client.</summary>
    Task<ClientDetailDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>Creates a new client with an auto-generated code (CLI-n).</summary>
    Task<ClientDetailDto> CreateAsync(CreateClientDto request, CancellationToken cancellationToken = default);

    /// <summary>Updates an existing client without changing its generated code.</summary>
    Task<ClientDetailDto> UpdateAsync(int id, UpdateClientDto request, CancellationToken cancellationToken = default);

    /// <summary>Deactivates a client if none of its assets are currently assigned.</summary>
    Task DeactivateAsync(int id, CancellationToken cancellationToken = default);

    #endregion
}
