using Assets.Domain.Dtos.Assets;
using Assets.Domain.Entities;
using AutoMapper;

namespace Assets.Domain.Mappings;

public sealed class AssetProfile : Profile
{
    #region Constructor

    public AssetProfile()
    {
        CreateMap<Asset, AssetDetailDto>()
            .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Category.Name))
            .ForMember(dest => dest.CategoryCode, opt => opt.MapFrom(src => src.Category.Code))
            .ForMember(dest => dest.ClientName, opt => opt.MapFrom(src => src.Client != null ? src.Client.Name : null))
            .ForMember(dest => dest.ClientCode, opt => opt.MapFrom(src => src.Client != null ? src.Client.Code : null))
            .ForMember(dest => dest.IsClientAsset, opt => opt.MapFrom(src => src.ClientId != null))
            .ForMember(dest => dest.RequiresSerialNumber, opt => opt.MapFrom(src => src.Category.RequiresSerialNumber))
            .ForMember(dest => dest.Specs, opt => opt.Ignore())
            .ForMember(
                dest => dest.CurrentHolderEmployeeId,
                opt => opt.MapFrom(src => src.Assignments.Where(a => a.ReturnedOn == null).Select(a => (int?)a.EmployeeId).FirstOrDefault()))
            .ForMember(
                dest => dest.CurrentHolderName,
                opt => opt.MapFrom(src => src.Assignments.Where(a => a.ReturnedOn == null).Select(a => a.Employee.FullName).FirstOrDefault()))
            .ForMember(
                dest => dest.CurrentHolderEmployeeCode,
                opt => opt.MapFrom(src => src.Assignments.Where(a => a.ReturnedOn == null).Select(a => a.Employee.EmployeeCode).FirstOrDefault()))
            .ForMember(
                dest => dest.CurrentHolderAssignedOn,
                opt => opt.MapFrom(src => src.Assignments.Where(a => a.ReturnedOn == null).Select(a => (DateTime?)a.AssignedOn).FirstOrDefault()))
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
