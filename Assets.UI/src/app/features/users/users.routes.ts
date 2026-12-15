import { Routes } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { UsersEffects } from './state/users.effects';
import { usersFeature } from './state/users.reducer';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    providers: [provideState(usersFeature), provideEffects(UsersEffects)],
    loadComponent: () => import('./pages/users/users.component').then((m) => m.UsersComponent),
  },
];
