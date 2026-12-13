using Assets.Domain.Dtos.History;
using Assets.Domain.Entities;
using AutoMapper;

namespace Assets.Domain.Mappings;

/// <summary>
/// AutoMapper profile for asset history timeline DTOs.
/// </summary>
public sealed class HistoryProfile : Profile
{
    #region Constructor

    /// <summary>
    /// Configures mappings for <see cref="AssetHistory"/>.
    /// </summary>
    public HistoryProfile()
    {
        CreateMap<AssetHistory, AssetHistoryDto>()
            .ForMember(dest => dest.AssetTag, opt => opt.MapFrom(src => src.Asset.AssetTag))
            .ForMember(dest => dest.AssetName, opt => opt.MapFrom(src => src.Asset.Name))
            .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => src.Employee != null ? src.Employee.FullName : null))
            .ForMember(dest => dest.PerformedByName, opt => opt.MapFrom(src => src.PerformedByUser.FullName));
    }

    #endregion
}
