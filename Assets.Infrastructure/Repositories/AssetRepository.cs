using Assets.Common.Constants;
using Assets.Common.Helpers;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Assets;
using Assets.Domain.Entities;
using Assets.Domain.Enums;
using Assets.Domain.Interfaces.Repositories;
using Assets.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Assets.Infrastructure.Repositories;

/// <summary>
/// EF Core repository for <see cref="Asset"/> entities.
/// </summary>
public sealed class AssetRepository : GenericRepository<Asset>, IAssetRepository
{
    #region Fields

    private readonly IClock _clock;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="AssetRepository"/>.
    /// </summary>
    public AssetRepository(AssetsDbContext dbContext, IClock clock) : base(dbContext)
    {
        _clock = clock;
    }

    #endregion

    #region Public Methods

    /// <inheritdoc />
    public async Task<PagedResult<AssetListDto>> GetPagedAsync(
        AssetFilterRequest filter,
        CancellationToken cancellationToken = default)
    {
        var query = DbSet.AsNoTracking().AsQueryable();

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
                PurchaseDate = a.PurchaseDate,
                Cost = a.Cost,
                WarrantyExpiryDate = a.WarrantyExpiryDate,
                Location = a.Location,
                Status = a.Status,
                CurrentCondition = a.CurrentCondition,
                AssignedToEmployeeId = a.Assignments
                    .Where(asn => asn.ReturnedOn == null)
                    .Select(asn => (int?)asn.EmployeeId)
                    .FirstOrDefault(),
                AssignedToEmployeeName = a.Assignments
                    .Where(asn => asn.ReturnedOn == null)
                    .Select(asn => asn.Employee.FullName)
                    .FirstOrDefault()
            })
            .ToListAsync(cancellationToken);

        return new PagedResult<AssetListDto>(items, totalCount, filter.Page, filter.PageSize);
    }

    /// <inheritdoc />
    public Task<Asset?> GetDetailByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        return DbSet.AsNoTracking()
            .Include(a => a.Category)
            .Include(a => a.Assignments.Where(asn => asn.ReturnedOn == null))
                .ThenInclude(asn => asn.Employee)
            .Include(a => a.Assignments.Where(asn => asn.ReturnedOn == null))
                .ThenInclude(asn => asn.AssignedByUser)
            .FirstOrDefaultAsync(a => a.Id == id, cancellationToken);
    }

    /// <inheritdoc />
    public Task<Asset?> GetWithCategoryForUpdateAsync(int id, CancellationToken cancellationToken = default)
    {
        return DbSet
            .Include(a => a.Category)
            .FirstOrDefaultAsync(a => a.Id == id, cancellationToken);
    }

    /// <inheritdoc />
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

    /// <inheritdoc />
    public Task<bool> HasAnyAssignmentHistoryAsync(int assetId, CancellationToken cancellationToken = default)
    {
        return DbContext.AssetAssignments.AsNoTracking()
            .AnyAsync(a => a.AssetId == assetId, cancellationToken);
    }

    /// <inheritdoc />
    public async Task<string> GenerateNextAssetTagAsync(string categoryCode, CancellationToken cancellationToken = default)
    {
        var normalizedCode = categoryCode.Trim().ToUpperInvariant();
        var prefix = $"{AssetTagPrefixes.GlobalPrefix}{AssetTagPrefixes.Separator}{normalizedCode}{AssetTagPrefixes.Separator}";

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

        var nextSequence = maxSequence + 1;
        return $"{prefix}{nextSequence.ToString(AssetTagPrefixes.SequenceFormat)}";
    }

    #endregion

    #region Private Methods

    private static IQueryable<Asset> ApplySorting(IQueryable<Asset> query, string? sortBy, string sortDirection)
    {
        var isAsc = string.Equals(sortDirection, PaginationDefaults.Ascending, StringComparison.OrdinalIgnoreCase);

        return sortBy?.Trim().ToLowerInvariant() switch
        {
            SortFields.AssetTag => isAsc ? query.OrderBy(a => a.AssetTag) : query.OrderByDescending(a => a.AssetTag),
            SortFields.Name => isAsc ? query.OrderBy(a => a.Name) : query.OrderByDescending(a => a.Name),
            SortFields.PurchaseDate => isAsc ? query.OrderBy(a => a.PurchaseDate) : query.OrderByDescending(a => a.PurchaseDate),
            SortFields.Cost => isAsc ? query.OrderBy(a => a.Cost) : query.OrderByDescending(a => a.Cost),
            SortFields.WarrantyExpiryDate => isAsc ? query.OrderBy(a => a.WarrantyExpiryDate) : query.OrderByDescending(a => a.WarrantyExpiryDate),
            SortFields.Status => isAsc ? query.OrderBy(a => a.Status) : query.OrderByDescending(a => a.Status),
            SortFields.CreatedOn => isAsc ? query.OrderBy(a => a.CreatedOn) : query.OrderByDescending(a => a.CreatedOn),
            _ => isAsc ? query.OrderBy(a => a.Id) : query.OrderByDescending(a => a.Id)
        };
    }

    #endregion
}
