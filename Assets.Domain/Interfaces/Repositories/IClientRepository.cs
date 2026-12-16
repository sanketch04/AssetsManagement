using Assets.Common.Responses;
using Assets.Domain.Dtos.Clients;
using Assets.Domain.Entities;

namespace Assets.Domain.Interfaces.Repositories;

public interface IClientRepository : IGenericRepository<Client>
{
    #region Public Methods

    /// <summary>Returns a paginated, searchable list of clients projected with asset counts.</summary>
    Task<PagedResult<ClientListDto>> GetPagedAsync(
        PagedRequest request,
        bool? isActive,
        CancellationToken cancellationToken = default);

    /// <summary>Retrieves detailed client information with asset breakdown counts by ID.</summary>
    Task<ClientDetailDto?> GetDetailByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>Returns all active clients ordered by name for dropdown selection.</summary>
    Task<IReadOnlyList<ClientLookupDto>> GetActiveDropdownAsync(CancellationToken cancellationToken = default);

    /// <summary>Generates the next sequential client code across all historical records.</summary>
    Task<string> GenerateNextClientCodeAsync(CancellationToken cancellationToken = default);

    /// <summary>Checks whether a client name already exists (optionally excluding a client ID).</summary>
    Task<bool> NameExistsAsync(string name, int? excludeId = null, CancellationToken cancellationToken = default);

    /// <summary>Checks whether any asset belonging to this client is currently assigned to an employee.</summary>
    Task<bool> HasAssignedAssetsAsync(int clientId, CancellationToken cancellationToken = default);

    #endregion
}
