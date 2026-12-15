import { Routes } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { AssignmentsEffects } from './state/assignments.effects';
import { assignmentsFeature } from './state/assignments.reducer';

export const ASSIGNMENTS_ROUTES: Routes = [
  {
    path: '',
    providers: [provideState(assignmentsFeature), provideEffects(AssignmentsEffects)],
    loadComponent: () =>
      import('./pages/assignments/assignments.component').then((m) => m.AssignmentsComponent),
  },
];
