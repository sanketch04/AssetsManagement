using Assets.Common.Constants;
using Assets.Common.Responses;
using Assets.Domain.Dtos.Categories;
using Assets.Domain.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Assets.Api.Controllers;

/// <summary>
/// Manages asset categories and their dynamic specification field templates.
/// </summary>
[ApiController]
[Route("api/categories")]
[Authorize(Roles = RoleNames.SuperAdminOrAdmin)]
public sealed class CategoriesController : ControllerBase
{
    #region Fields

    private readonly ICategoryService _categoryService;

    #endregion

    #region Constructor

    /// <summary>
    /// Initializes a new instance of <see cref="CategoriesController"/>.
    /// </summary>
    public CategoriesController(ICategoryService categoryService)
    {
        _categoryService = categoryService;
    }

    #endregion

    #region GET Endpoints

    /// <summary>
    /// Returns a paginated list of asset categories.
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<CategoryDto>>>> GetAllAsync(
        [FromQuery] PagedRequest request,
        [FromQuery] bool? isActive,
        CancellationToken cancellationToken)
    {
        var result = await _categoryService.GetPagedAsync(request, isActive, cancellationToken);
        return Ok(ApiResponse<PagedResult<CategoryDto>>.Ok(result));
    }

    /// <summary>
    /// Retrieves a category by ID.
    /// </summary>
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ApiResponse<CategoryDto>>> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        var result = await _categoryService.GetByIdAsync(id, cancellationToken);
        return Ok(ApiResponse<CategoryDto>.Ok(result));
    }

    /// <summary>
    /// Returns the parsed dynamic specification field template for a category.
    /// </summary>
    [HttpGet("{id:int}/field-template")]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<CategoryFieldDefinitionDto>>>> GetFieldTemplateAsync(
        int id,
        CancellationToken cancellationToken)
    {
        var result = await _categoryService.GetFieldTemplateAsync(id, cancellationToken);
        return Ok(ApiResponse<IReadOnlyList<CategoryFieldDefinitionDto>>.Ok(result));
    }

    #endregion

    #region POST Endpoints

    /// <summary>
    /// Creates a new asset category.
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<CategoryDto>>> CreateAsync(
        [FromBody] CreateCategoryDto request,
        CancellationToken cancellationToken)
    {
        var result = await _categoryService.CreateAsync(request, cancellationToken);
        return StatusCode(StatusCodes.Status201Created, ApiResponse<CategoryDto>.Ok(result, AppMessages.CategoryCreated));
    }

    #endregion

    #region PUT Endpoints

    /// <summary>
    /// Updates an existing asset category.
    /// </summary>
    [HttpPut("{id:int}")]
    public async Task<ActionResult<ApiResponse<CategoryDto>>> UpdateAsync(
        int id,
        [FromBody] UpdateCategoryDto request,
        CancellationToken cancellationToken)
    {
        var result = await _categoryService.UpdateAsync(id, request, cancellationToken);
        return Ok(ApiResponse<CategoryDto>.Ok(result, AppMessages.CategoryUpdated));
    }

    #endregion

    #region DELETE Endpoints

    /// <summary>
    /// Deactivates an asset category.
    /// </summary>
    [HttpDelete("{id:int}")]
    public async Task<ActionResult<ApiResponse<object?>>> DeactivateAsync(int id, CancellationToken cancellationToken)
    {
        await _categoryService.DeactivateAsync(id, cancellationToken);
        return Ok(ApiResponse<object?>.Ok(null, AppMessages.CategoryDeactivated));
    }

    #endregion
}
