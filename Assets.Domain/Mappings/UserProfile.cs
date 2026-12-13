using Assets.Domain.Dtos.Auth;
using Assets.Domain.Dtos.Users;
using Assets.Domain.Entities;
using AutoMapper;

namespace Assets.Domain.Mappings;

public sealed class UserProfile : Profile
{
    #region Constructor

    public UserProfile()
    {
        CreateMap<User, UserDto>();
        CreateMap<User, CurrentUserDto>();
    }

    #endregion
}
