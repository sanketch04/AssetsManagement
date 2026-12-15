import { Routes } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { CategoriesEffects } from './state/categories.effects';
import { categoriesFeature } from './state/categories.reducer';

export const CATEGORIES_ROUTES: Routes = [
  {
    path: '',
    providers: [provideState(categoriesFeature), provideEffects(CategoriesEffects)],
    loadComponent: () =>
      import('./pages/categories/categories.component').then((m) => m.CategoriesComponent),
  },
];
