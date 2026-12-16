// Side effects for categories: API calls through CategoriesApi and user notification toasts.

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of, switchMap } from 'rxjs';
import { CategoriesApi } from '../../../core/api/categories.api';
import { ToastService } from '../../../core/services/toast.service';
import { ReferenceActions } from '../../../core/state/reference/reference.actions';
import { extractApiError } from '../../../shared/utils/error.util';
import { buildQueryCacheKey } from '../../../shared/utils/query-cache.util';
import { CategoriesActions } from './categories.actions';

@Injectable()
export class CategoriesEffects {
  // #region Fields

  private readonly actions$ = inject(Actions);
  private readonly categoriesApi = inject(CategoriesApi);
  private readonly toastService = inject(ToastService);

  // #endregion

  // #region Effects

  loadCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.loadCategories),
      switchMap(({ query }) => {
        const key = buildQueryCacheKey(query);
        return this.categoriesApi.getPaged(query).pipe(
          map((paged) =>
            CategoriesActions.loadCategoriesSuccess({
              key,
              paged,
              loadedAt: Date.now(),
            }),
          ),
          catchError((err: unknown) => {
            this.toastService.error(extractApiError(err, 'Failed to load categories.').message);
            return of(CategoriesActions.loadCategoriesFailure({ key }));
          }),
        );
      }),
    ),
  );

  loadFieldTemplate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.loadFieldTemplate),
      switchMap(({ categoryId }) =>
        this.categoriesApi.getFieldTemplate(categoryId).pipe(
          map((fields) => CategoriesActions.loadFieldTemplateSuccess({ fields })),
          catchError(() => of(CategoriesActions.loadFieldTemplateFailure())),
        ),
      ),
    ),
  );

  createCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.createCategory),
      exhaustMap(({ request }) =>
        this.categoriesApi.create(request).pipe(
          switchMap((category) => {
            this.toastService.success('Category created successfully.');
            return of(
              CategoriesActions.createCategorySuccess({ category }),
              ReferenceActions.invalidateCategories(),
            );
          }),
          catchError((err: unknown) =>
            of(
              CategoriesActions.createCategoryFailure({
                error: extractApiError(err, 'Failed to save category.'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  updateCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.updateCategory),
      exhaustMap(({ id, request }) =>
        this.categoriesApi.update(id, request).pipe(
          switchMap((category) => {
            this.toastService.success('Category updated successfully.');
            return of(
              CategoriesActions.updateCategorySuccess({ category }),
              ReferenceActions.invalidateCategories(),
            );
          }),
          catchError((err: unknown) =>
            of(
              CategoriesActions.updateCategoryFailure({
                error: extractApiError(err, 'Failed to save category.'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  deactivateCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.deactivateCategory),
      exhaustMap(({ id }) =>
        this.categoriesApi.deactivate(id).pipe(
          switchMap((message) => {
            this.toastService.success(message || 'Category deactivated.');
            return of(
              CategoriesActions.deactivateCategorySuccess(),
              ReferenceActions.invalidateCategories(),
            );
          }),
          catchError((err: unknown) => {
            this.toastService.error(extractApiError(err, 'Failed to deactivate category.').message);
            return of(CategoriesActions.deactivateCategoryFailure());
          }),
        ),
      ),
    ),
  );

  // #endregion
}
