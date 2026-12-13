using Assets.Domain.Dtos.Auth;
using Assets.Domain.Dtos.Users;
using Assets.Domain.Entities;
using AutoMapper;

namespace Assets.Domain.Mappings;

/// <summary>
/// AutoMapper profile for user and authentication DTOs.
/// </summary>
public sealed class UserProfile : Profile
{
    #region Constructor

    /// <summary>
    /// Configures mappings for <see cref="User"/>.
    /// </summary>
    public UserProfile()
    {
        CreateMap<User, UserDto>();
        CreateMap<User, CurrentUserDto>();
    }

    #endregion
}
