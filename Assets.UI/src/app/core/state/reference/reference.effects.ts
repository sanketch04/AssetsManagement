// Root effects loading active categories and clients once per session until invalidated.

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, filter, map, of, switchMap, withLatestFrom } from 'rxjs';
import { CategoriesApi } from '../../api/categories.api';
import { ClientsApi } from '../../api/clients.api';
import { ReferenceActions } from './reference.actions';
import { selectCategoriesLoaded, selectClientsLoaded } from './reference.selectors';

@Injectable()
export class ReferenceEffects {
  // #region Fields

  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);
  private readonly categoriesApi = inject(CategoriesApi);
  private readonly clientsApi = inject(ClientsApi);

  // #endregion

  // #region Effects

  loadCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReferenceActions.loadCategories),
      withLatestFrom(this.store.select(selectCategoriesLoaded)),
      filter(([, loaded]) => !loaded),
      switchMap(() =>
        this.categoriesApi
          .getPaged({ page: 1, pageSize: 100, isActive: true, sortBy: 'name', sortDirection: 'asc' })
          .pipe(
            map((res) => ReferenceActions.loadCategoriesSuccess({ categories: res.items })),
            catchError(() => of(ReferenceActions.loadCategoriesFailure())),
          ),
      ),
    ),
  );

  loadClients$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReferenceActions.loadClients),
      withLatestFrom(this.store.select(selectClientsLoaded)),
      filter(([, loaded]) => !loaded),
      switchMap(() =>
        this.clientsApi.getDropdown().pipe(
          map((clients) => ReferenceActions.loadClientsSuccess({ clients })),
          catchError(() => of(ReferenceActions.loadClientsFailure())),
        ),
      ),
    ),
  );

  // #endregion
}
