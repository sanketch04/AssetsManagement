using Assets.Common.Helpers;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Assets;
using Assets.Domain.Entities;
using Assets.Domain.Enums;
using Assets.Domain.Interfaces.Repositories;
using Assets.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Assets.Infrastructure.Repositories;

public sealed class AssetRepository : GenericRepository<Asset>, IAssetRepository
{
    #region Fields

    private readonly IClock _clock;

    #endregion

    #region Constructor

    public AssetRepository(AssetsDbContext dbContext, IClock clock) : base(dbContext)
    {
        _clock = clock;
    }

    #endregion

    #region Public Methods

    public async Task<PagedResult<AssetListDto>> GetPagedAsync(
        AssetFilterRequest filter,
        CancellationToken cancellationToken = default)
    {
        var query = ApplyFilters(DbSet.AsNoTracking().WhereInScope(filter.Scope, filter.ClientId), filter);
        query = ApplySorting(query, filter.SortBy, filter.SortDirection);

        var totalCount = await query.CountAsync(cancellationToken);
        var items = await query
            .Skip((filter.Page - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .Select(a => new AssetListDto
            {
                Id = a.Id,
                AssetTag = a.AssetTag,
                SerialNumber = a.SerialNumber,
                Name = a.Name,
                Brand = a.Brand,
                Model = a.Model,
                CategoryId = a.CategoryId,
                CategoryName = a.Category.Name,
                CategoryCode = a.Category.Code,
                ClientId = a.ClientId,
                ClientName = a.Client != null ? a.Client.Name : null,
                ClientCode = a.Client != null ? a.Client.Code : null,
                IsClientAsset = a.ClientId != null,
                PurchaseDate = a.PurchaseDate,
                Cost = a.Cost,
                WarrantyExpiryDate = a.WarrantyExpiryDate,
                Location = a.Location,
                ImagePath = a.ImagePath,
                Status = a.Status,
                CurrentCondition = a.CurrentCondition,
                CurrentHolderEmployeeId = a.Assignments
                    .Where(asn => asn.ReturnedOn == null)
                    .Select(asn => (int?)asn.EmployeeId)
                    .FirstOrDefault(),
                CurrentHolderName = a.Assignments
                    .Where(asn => asn.ReturnedOn == null)
                    .Select(asn => asn.Employee.FullName)
                    .FirstOrDefault(),
                CurrentHolderEmployeeCode = a.Assignments
                    .Where(asn => asn.ReturnedOn == null)
                    .Select(asn => asn.Employee.EmployeeCode)
                    .FirstOrDefault(),
                CurrentHolderAssignedOn = a.Assignments
                    .Where(asn => asn.ReturnedOn == null)
                    .Select(asn => (DateTime?)asn.AssignedOn)
                    .FirstOrDefault()
            })
            .ToListAsync(cancellationToken);

        return new PagedResult<AssetListDto>(items, totalCount, filter.Page, filter.PageSize);
    }

    public Task<Asset?> GetDetailByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        return DbSet.AsNoTracking()
            .Include(a => a.Category)
            .Include(a => a.Client)
            .Include(a => a.Assignments.Where(asn => asn.ReturnedOn == null))
                .ThenInclude(asn => asn.Employee)
            .Include(a => a.Assignments.Where(asn => asn.ReturnedOn == null))
                .ThenInclude(asn => asn.AssignedByUser)
            .FirstOrDefaultAsync(a => a.Id == id, cancellationToken);
    }

    public Task<Asset?> GetWithCategoryForUpdateAsync(int id, CancellationToken cancellationToken = default)
    {
        return DbSet
            .Include(a => a.Category)
            .Include(a => a.Client)
            .FirstOrDefaultAsync(a => a.Id == id, cancellationToken);
    }

    public Task<bool> SerialNumberExistsAsync(
        string serialNumber,
        int? excludeId = null,
        CancellationToken cancellationToken = default)
    {
        var normalized = serialNumber.Trim().ToLowerInvariant();
        return DbSet.AsNoTracking().AnyAsync(
            a => a.SerialNumber != null &&
                 a.SerialNumber.ToLower() == normalized &&
                 (!excludeId.HasValue || a.Id != excludeId.Value),
            cancellationToken);
    }

    public Task<bool> HasAnyAssignmentHistoryAsync(int assetId, CancellationToken cancellationToken = default)
    {
        return DbContext.AssetAssignments.AsNoTracking()
            .AnyAsync(a => a.AssetId == assetId, cancellationToken);
    }

    public async Task<string> GenerateNextAssetTagAsync(
        string categoryCode,
        bool isClientAsset = false,
        CancellationToken cancellationToken = default)
    {
        var normalizedCode = categoryCode.Trim().ToUpperInvariant();
        var tagPrefix = isClientAsset ? "CLT" : "AST";
        var prefix = $"{tagPrefix}-{normalizedCode}-";

        // Ignore soft-delete filters so retired or deleted asset tags are never reused.
        var existingTags = await DbSet.IgnoreQueryFilters()
            .AsNoTracking()
            .Where(a => a.AssetTag.StartsWith(prefix))
            .Select(a => a.AssetTag)
            .ToListAsync(cancellationToken);

        var maxSequence = 0;
        foreach (var tag in existingTags)
        {
            var suffix = tag.Substring(prefix.Length);
            if (int.TryParse(suffix, out var numericValue) && numericValue > maxSequence)
            {
                maxSequence = numericValue;
            }
        }

        return $"{prefix}{(maxSequence + 1):D5}";
    }

    #endregion

    #region Private Methods

    private IQueryable<Asset> ApplyFilters(IQueryable<Asset> query, AssetFilterRequest filter)
    {
        if (filter.CategoryId.HasValue)
        {
            query = query.Where(a => a.CategoryId == filter.CategoryId.Value);
        }

        if (filter.Status.HasValue)
        {
            query = query.Where(a => a.Status == filter.Status.Value);
        }

        if (filter.Condition.HasValue)
        {
            query = query.Where(a => a.CurrentCondition == filter.Condition.Value);
        }

        if (filter.IsAssigned.HasValue)
        {
            query = filter.IsAssigned.Value
                ? query.Where(a => a.Status == AssetStatus.Assigned && a.Assignments.Any(asn => asn.ReturnedOn == null))
                : query.Where(a => a.Status != AssetStatus.Assigned && !a.Assignments.Any(asn => asn.ReturnedOn == null));
        }

        if (filter.IsDamaged == true)
        {
            query = query.Where(a =>
                a.CurrentCondition == AssetCondition.MinorDamage ||
                a.CurrentCondition == AssetCondition.Damaged ||
                a.CurrentCondition == AssetCondition.NotWorking);
        }

        if (filter.WarrantyExpiringInDays.HasValue)
        {
            var today = _clock.UtcNow.Date;
            var cutoff = today.AddDays(filter.WarrantyExpiringInDays.Value);
            query = query.Where(a =>
                a.Status != AssetStatus.Retired &&
                a.WarrantyExpiryDate.HasValue &&
                a.WarrantyExpiryDate.Value.Date >= today &&
                a.WarrantyExpiryDate.Value.Date <= cutoff);
        }

        if (filter.AssignedEmployeeId.HasValue)
        {
            var employeeId = filter.AssignedEmployeeId.Value;
            query = query.Where(a => a.Assignments.Any(asn => asn.EmployeeId == employeeId && asn.ReturnedOn == null));
        }

        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            var term = filter.Search.Trim();
            query = query.Where(a =>
                a.AssetTag.Contains(term) ||
                (a.SerialNumber != null && a.SerialNumber.Contains(term)) ||
                a.Name.Contains(term) ||
                a.Brand.Contains(term) ||
                a.Model.Contains(term));
        }

        return query;
    }

    private static IQueryable<Asset> ApplySorting(IQueryable<Asset> query, string? sortBy, string sortDirection)
    {
        var isAsc = string.Equals(sortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return sortBy?.Trim().ToLowerInvariant() switch
        {
            "assettag" => isAsc ? query.OrderBy(a => a.AssetTag) : query.OrderByDescending(a => a.AssetTag),
            "name" => isAsc ? query.OrderBy(a => a.Name) : query.OrderByDescending(a => a.Name),
            "purchasedate" => isAsc ? query.OrderBy(a => a.PurchaseDate) : query.OrderByDescending(a => a.PurchaseDate),
            "cost" => isAsc ? query.OrderBy(a => a.Cost) : query.OrderByDescending(a => a.Cost),
            "warrantyexpirydate" => isAsc ? query.OrderBy(a => a.WarrantyExpiryDate) : query.OrderByDescending(a => a.WarrantyExpiryDate),
            "status" => isAsc ? query.OrderBy(a => a.Status) : query.OrderByDescending(a => a.Status),
            "createdon" => isAsc ? query.OrderBy(a => a.CreatedOn) : query.OrderByDescending(a => a.CreatedOn),
            _ => isAsc ? query.OrderBy(a => a.Id) : query.OrderByDescending(a => a.Id)
        };
    }

    #endregion
}
