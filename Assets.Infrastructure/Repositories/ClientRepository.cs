using Assets.Common.Responses;
using Assets.Domain.Dtos.Clients;
using Assets.Domain.Entities;
using Assets.Domain.Enums;
using Assets.Domain.Interfaces.Repositories;
using Assets.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Assets.Infrastructure.Repositories;

public sealed class ClientRepository : GenericRepository<Client>, IClientRepository
{
    #region Constructor

    public ClientRepository(AssetsDbContext dbContext) : base(dbContext)
    {
    }

    #endregion

    #region Public Methods

    public async Task<PagedResult<ClientListDto>> GetPagedAsync(
        PagedRequest request,
        bool? isActive,
        CancellationToken cancellationToken = default)
    {
        var query = DbSet.AsNoTracking().AsQueryable();

        if (isActive.HasValue)
        {
            query = query.Where(c => c.IsActive == isActive.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim();
            query = query.Where(c =>
                c.Name.Contains(term) ||
                c.Code.Contains(term) ||
                c.ContactPersonName.Contains(term) ||
                c.ContactEmail.Contains(term) ||
                c.ContactPhone.Contains(term));
        }

        query = ApplySorting(query, request.SortBy, request.SortDirection);

        var totalCount = await query.CountAsync(cancellationToken);
        var items = await query
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(c => new ClientListDto
            {
                Id = c.Id,
                Code = c.Code,
                Name = c.Name,
                ContactPersonName = c.ContactPersonName,
                ContactEmail = c.ContactEmail,
                ContactPhone = c.ContactPhone,
                Address = c.Address,
                IsActive = c.IsActive,
                TotalAssetsCount = c.Assets.Count(),
                AssignedAssetsCount = c.Assets.Count(a => a.Status == AssetStatus.Assigned),
                CreatedOn = c.CreatedOn
            })
            .ToListAsync(cancellationToken);

        return new PagedResult<ClientListDto>(items, totalCount, request.Page, request.PageSize);
    }

    public Task<ClientDetailDto?> GetDetailByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        return DbSet.AsNoTracking()
            .Where(c => c.Id == id)
            .Select(c => new ClientDetailDto
            {
                Id = c.Id,
                Code = c.Code,
                Name = c.Name,
                ContactPersonName = c.ContactPersonName,
                ContactEmail = c.ContactEmail,
                ContactPhone = c.ContactPhone,
                Address = c.Address,
                Notes = c.Notes,
                IsActive = c.IsActive,
                TotalAssetsCount = c.Assets.Count(),
                AssignedAssetsCount = c.Assets.Count(a => a.Status == AssetStatus.Assigned),
                AvailableAssetsCount = c.Assets.Count(a => a.Status == AssetStatus.Available),
                UnderRepairAssetsCount = c.Assets.Count(a => a.Status == AssetStatus.UnderRepair),
                CreatedOn = c.CreatedOn,
                ModifiedOn = c.ModifiedOn
            })
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<ClientLookupDto>> GetActiveDropdownAsync(CancellationToken cancellationToken = default)
    {
        return await DbSet.AsNoTracking()
            .Where(c => c.IsActive)
            .OrderBy(c => c.Name)
            .Select(c => new ClientLookupDto
            {
                Id = c.Id,
                Code = c.Code,
                Name = c.Name,
                ContactPersonName = c.ContactPersonName,
                ContactEmail = c.ContactEmail
            })
            .ToListAsync(cancellationToken);
    }

    public async Task<string> GenerateNextClientCodeAsync(CancellationToken cancellationToken = default)
    {
        const string prefix = "CLI-";

        // Ignore soft-delete filters so deleted client codes are never reused.
        var existingCodes = await DbSet.IgnoreQueryFilters()
            .AsNoTracking()
            .Where(c => c.Code.StartsWith(prefix))
            .Select(c => c.Code)
            .ToListAsync(cancellationToken);

        var maxNumber = 0;
        foreach (var code in existingCodes)
        {
            var suffix = code.Substring(prefix.Length);
            if (int.TryParse(suffix, out var numericValue) && numericValue > maxNumber)
            {
                maxNumber = numericValue;
            }
        }

        return $"{prefix}{maxNumber + 1}";
    }

    public Task<bool> NameExistsAsync(string name, int? excludeId = null, CancellationToken cancellationToken = default)
    {
        var normalized = name.Trim().ToLowerInvariant();
        return DbSet.AsNoTracking().AnyAsync(
            c => c.Name.ToLower() == normalized && (!excludeId.HasValue || c.Id != excludeId.Value),
            cancellationToken);
    }

    public Task<bool> HasAssignedAssetsAsync(int clientId, CancellationToken cancellationToken = default)
    {
        return DbContext.Assets.AsNoTracking()
            .AnyAsync(a => a.ClientId == clientId && a.Status == AssetStatus.Assigned, cancellationToken);
    }

    #endregion

    #region Private Methods

    private static IQueryable<Client> ApplySorting(IQueryable<Client> query, string? sortBy, string sortDirection)
    {
        var isAsc = string.Equals(sortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return sortBy?.Trim().ToLowerInvariant() switch
        {
            // Order by Id so numeric suffixes (CLI-2 before CLI-10) sort naturally.
            "code" => isAsc ? query.OrderBy(c => c.Id) : query.OrderByDescending(c => c.Id),
            "contactpersonname" => isAsc ? query.OrderBy(c => c.ContactPersonName) : query.OrderByDescending(c => c.ContactPersonName),
            "createdon" => isAsc ? query.OrderBy(c => c.CreatedOn) : query.OrderByDescending(c => c.CreatedOn),
            _ => isAsc ? query.OrderBy(c => c.Name) : query.OrderByDescending(c => c.Name)
        };
    }

    #endregion
}
