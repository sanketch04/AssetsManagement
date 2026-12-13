import { UserRole } from './enums.model';

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface CurrentUserDto {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  lastLoginOn: string | null;
}

export interface AuthResponseDto {
  token: string;
  expiresAtUtc: string;
  user: CurrentUserDto;
}
