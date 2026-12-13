using Assets.Domain.Dtos.Employees;
using Assets.Domain.Entities;
using AutoMapper;

namespace Assets.Domain.Mappings;

/// <summary>
/// AutoMapper profile for employee DTOs.
/// </summary>
public sealed class EmployeeProfile : Profile
{
    #region Constructor

    /// <summary>
    /// Configures mappings for <see cref="Employee"/>.
    /// </summary>
    public EmployeeProfile()
    {
        CreateMap<Employee, EmployeeDto>()
            .ForMember(
                dest => dest.ActiveAssetsCount,
                opt => opt.MapFrom(src => src.Assignments.Count(a => a.ReturnedOn == null && !a.IsDeleted)));

        CreateMap<Employee, EmployeeLookupDto>();

        CreateMap<CreateEmployeeDto, Employee>()
            .ForMember(dest => dest.EmployeeCode, opt => opt.MapFrom(src => src.EmployeeCode.Trim().ToUpperInvariant()))
            .ForMember(dest => dest.FullName, opt => opt.MapFrom(src => src.FullName.Trim()))
            .ForMember(dest => dest.Email, opt => opt.MapFrom(src => src.Email.Trim().ToLowerInvariant()))
            .ForMember(dest => dest.IsActive, opt => opt.MapFrom(_ => true));
    }

    #endregion
}
