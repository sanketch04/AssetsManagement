using Assets.Domain.Dtos.Assignments;
using Assets.Domain.Entities;
using AutoMapper;

namespace Assets.Domain.Mappings;

public sealed class AssignmentProfile : Profile
{
    #region Constructor

    public AssignmentProfile()
    {
        CreateMap<AssetAssignment, AssetAssignmentDto>()
            .ForMember(dest => dest.AssetTag, opt => opt.MapFrom(src => src.Asset.AssetTag))
            .ForMember(dest => dest.AssetName, opt => opt.MapFrom(src => src.Asset.Name))
            .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Asset.Category.Name))
            .ForMember(dest => dest.IsClientAsset, opt => opt.MapFrom(src => src.Asset.ClientId != null))
            .ForMember(dest => dest.ClientName, opt => opt.MapFrom(src => src.Asset.Client != null ? src.Asset.Client.Name : null))
            .ForMember(dest => dest.EmployeeCode, opt => opt.MapFrom(src => src.Employee.EmployeeCode))
            .ForMember(dest => dest.EmployeeName, opt => opt.MapFrom(src => src.Employee.FullName))
            .ForMember(dest => dest.EmployeeDepartment, opt => opt.MapFrom(src => src.Employee.Department))
            .ForMember(dest => dest.AssignedByName, opt => opt.MapFrom(src => src.AssignedByUser.FullName))
            .ForMember(dest => dest.CollectedByName, opt => opt.MapFrom(src => src.CollectedByUser != null ? src.CollectedByUser.FullName : null))
            .ForMember(dest => dest.IsActive, opt => opt.MapFrom(src => src.ReturnedOn == null));
    }

    #endregion
}
