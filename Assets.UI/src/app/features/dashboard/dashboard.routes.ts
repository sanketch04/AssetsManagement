import { Routes } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { AssetsEffects } from '../assets/state/assets.effects';
import { assetsFeature } from '../assets/state/assets.reducer';
import { DashboardEffects } from './state/dashboard.effects';
import { dashboardFeature } from './state/dashboard.reducer';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    providers: [
      provideState(dashboardFeature),
      provideState(assetsFeature),
      provideEffects([DashboardEffects, AssetsEffects]),
    ],
    loadComponent: () =>
      import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
];
