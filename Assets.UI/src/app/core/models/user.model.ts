import { UserRole } from './enums.model';

export interface UserDto {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  lastLoginOn: string | null;
  createdOn: string;
}

export interface CreateUserDto {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface UpdateUserDto {
  fullName: string;
  role: UserRole;
  isActive: boolean;
}

export interface ResetPasswordDto {
  newPassword: string;
}
