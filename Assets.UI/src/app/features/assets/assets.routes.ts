import { Routes } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { unsavedChangesGuard } from '../../core/guards/unsaved-changes.guard';
import { AssignmentsEffects } from '../assignments/state/assignments.effects';
import { assignmentsFeature } from '../assignments/state/assignments.reducer';
import { AssetsEffects } from './state/assets.effects';
import { assetsFeature } from './state/assets.reducer';

export const ASSETS_ROUTES: Routes = [
  {
    path: '',
    providers: [
      provideState(assetsFeature),
      provideState(assignmentsFeature),
      provideEffects([AssetsEffects, AssignmentsEffects]),
    ],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/assets-list/assets-list.component').then((m) => m.AssetsListComponent),
      },
      {
        path: 'new',
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./pages/asset-form/asset-form.component').then((m) => m.AssetFormComponent),
      },
      {
        path: ':id/edit',
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./pages/asset-form/asset-form.component').then((m) => m.AssetFormComponent),
      },
      {
        path: ':id',
        loadComponent: () =>
          import('./pages/asset-detail/asset-detail.component').then((m) => m.AssetDetailComponent),
      },
    ],
  },
];
