// NgRx actions for loading, creating, updating, resetting passwords, and deactivating system users.

import { createActionGroup, emptyProps, props } from '@ngrx/store';
import {
  CreateUserDto,
  PagedRequest,
  PagedResult,
  ResetPasswordDto,
  UpdateUserDto,
  UserDto,
} from '../../../core/models';
import { ParsedApiError } from '../../../shared/utils/error.util';

export const UsersActions = createActionGroup({
  source: 'Users',
  events: {
    'Load Users': props<{ query: PagedRequest }>(),
    'Load Users Success': props<{
      key: string;
      paged: PagedResult<UserDto>;
      loadedAt: number;
    }>(),
    'Load Users Failure': props<{ key: string }>(),
    'Create User': props<{ request: CreateUserDto }>(),
    'Create User Success': props<{ user: UserDto }>(),
    'Create User Failure': props<{ error: ParsedApiError }>(),
    'Update User': props<{ id: number; request: UpdateUserDto }>(),
    'Update User Success': props<{ user: UserDto }>(),
    'Update User Failure': props<{ error: ParsedApiError }>(),
    'Reset Password': props<{ id: number; request: ResetPasswordDto }>(),
    'Reset Password Success': emptyProps(),
    'Reset Password Failure': props<{ error: ParsedApiError }>(),
    'Deactivate User': props<{ id: number }>(),
    'Deactivate User Success': emptyProps(),
    'Deactivate User Failure': emptyProps(),
    'Reset Save Status': emptyProps(),
    'Reset Password Status': emptyProps(),
    'Reset Deactivate Status': emptyProps(),
  },
});
