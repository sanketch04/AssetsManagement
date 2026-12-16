import { Routes } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { AssetsEffects } from '../assets/state/assets.effects';
import { assetsFeature } from '../assets/state/assets.reducer';
import { ClientsEffects } from './state/clients.effects';
import { clientsFeature } from './state/clients.reducer';

export const CLIENTS_ROUTES: Routes = [
  {
    path: '',
    providers: [
      provideState(clientsFeature),
      provideState(assetsFeature),
      provideEffects([ClientsEffects, AssetsEffects]),
    ],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/clients-list/clients-list.component').then(
            (m) => m.ClientsListComponent,
          ),
      },
      {
        path: ':id',
        loadComponent: () =>
          import('./pages/client-detail/client-detail.component').then(
            (m) => m.ClientDetailComponent,
          ),
      },
    ],
  },
];
