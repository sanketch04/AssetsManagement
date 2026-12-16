using Assets.Domain.Dtos.Clients;
using Assets.Domain.Entities;
using AutoMapper;

namespace Assets.Domain.Mappings;

public sealed class ClientProfile : Profile
{
    #region Constructor

    public ClientProfile()
    {
        CreateMap<Client, ClientLookupDto>();

        CreateMap<CreateClientDto, Client>()
            .ForMember(dest => dest.Name, opt => opt.MapFrom(src => src.Name.Trim()))
            .ForMember(dest => dest.ContactPersonName, opt => opt.MapFrom(src => src.ContactPersonName.Trim()))
            .ForMember(dest => dest.ContactEmail, opt => opt.MapFrom(src => src.ContactEmail.Trim().ToLowerInvariant()))
            .ForMember(dest => dest.ContactPhone, opt => opt.MapFrom(src => src.ContactPhone.Trim()))
            .ForMember(dest => dest.Address, opt => opt.MapFrom(src => string.IsNullOrWhiteSpace(src.Address) ? null : src.Address.Trim()))
            .ForMember(dest => dest.Notes, opt => opt.MapFrom(src => string.IsNullOrWhiteSpace(src.Notes) ? null : src.Notes.Trim()))
            .ForMember(dest => dest.IsActive, opt => opt.MapFrom(_ => true));
    }

    #endregion
}
