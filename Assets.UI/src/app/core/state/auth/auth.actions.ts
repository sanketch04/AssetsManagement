// NgRx actions for authentication lifecycle: login, profile refresh, and logout.

import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { ParsedApiError } from '../../../shared/utils/error.util';
import { AuthResponseDto, CurrentUserDto, LoginRequestDto } from '../../models';

export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    'Login': props<{ request: LoginRequestDto }>(),
    'Login Success': props<{ response: AuthResponseDto }>(),
    'Login Failure': props<{ error: ParsedApiError }>(),
    'Clear Error': emptyProps(),
    'Refresh Me': emptyProps(),
    'Refresh Me Success': props<{ user: CurrentUserDto }>(),
    'Refresh Me Failure': emptyProps(),
    'Logout': props<{ redirectToLogin: boolean }>(),
  },
});
