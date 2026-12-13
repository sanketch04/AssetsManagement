using Assets.Domain.Dtos.Categories;
using Assets.Domain.Entities;
using AutoMapper;

namespace Assets.Domain.Mappings;

/// <summary>
/// AutoMapper profile for asset category DTOs.
/// </summary>
public sealed class CategoryProfile : Profile
{
    #region Constructor

    /// <summary>
    /// Configures mappings for <see cref="Category"/>.
    /// </summary>
    public CategoryProfile()
    {
        CreateMap<Category, CategoryDto>()
            .ForMember(dest => dest.Fields, opt => opt.Ignore());

        CreateMap<CreateCategoryDto, Category>()
            .ForMember(dest => dest.Code, opt => opt.MapFrom(src => src.Code.Trim().ToUpperInvariant()))
            .ForMember(dest => dest.Name, opt => opt.MapFrom(src => src.Name.Trim()))
            .ForMember(dest => dest.IsActive, opt => opt.MapFrom(_ => true));
    }

    #endregion
}
