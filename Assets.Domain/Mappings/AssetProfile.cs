using Assets.Domain.Dtos.Assets;
using Assets.Domain.Entities;
using AutoMapper;

namespace Assets.Domain.Mappings;

/// <summary>
/// AutoMapper profile for asset DTOs.
/// </summary>
public sealed class AssetProfile : Profile
{
    #region Constructor

    /// <summary>
    /// Configures mappings for <see cref="Asset"/>.
    /// </summary>
    public AssetProfile()
    {
        CreateMap<Asset, AssetDetailDto>()
            .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Category.Name))
            .ForMember(dest => dest.CategoryCode, opt => opt.MapFrom(src => src.Category.Code))
            .ForMember(dest => dest.RequiresSerialNumber, opt => opt.MapFrom(src => src.Category.RequiresSerialNumber))
            .ForMember(dest => dest.Specs, opt => opt.Ignore())
            .ForMember(
                dest => dest.CurrentAssignment,
                opt => opt.MapFrom(src => src.Assignments.FirstOrDefault(a => a.ReturnedOn == null)));

        CreateMap<CreateAssetDto, Asset>()
            .ForMember(dest => dest.Name, opt => opt.MapFrom(src => src.Name.Trim()))
            .ForMember(dest => dest.Brand, opt => opt.MapFrom(src => src.Brand.Trim()))
            .ForMember(dest => dest.Model, opt => opt.MapFrom(src => src.Model.Trim()))
            .ForMember(dest => dest.Location, opt => opt.MapFrom(src => src.Location.Trim()))
            .ForMember(
                dest => dest.SerialNumber,
                opt => opt.MapFrom(src => string.IsNullOrWhiteSpace(src.SerialNumber) ? null : src.SerialNumber.Trim()));
    }

    #endregion
}
