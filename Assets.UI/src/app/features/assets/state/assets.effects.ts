// Side effects for assets: CRUD, specs/categories lookup, image uploads, timeline, and repair/retire transitions.

import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, forkJoin, map, mergeMap, of, switchMap } from 'rxjs';
import { AssetsApi } from '../../../core/api/assets.api';
import { CategoriesApi } from '../../../core/api/categories.api';
import { ClientsApi } from '../../../core/api/clients.api';
import { ToastService } from '../../../core/services/toast.service';
import { extractApiError } from '../../../shared/utils/error.util';
import { AssetsActions } from './assets.actions';

@Injectable()
export class AssetsEffects {
  // #region Fields

  private readonly actions$ = inject(Actions);
  private readonly assetsApi = inject(AssetsApi);
  private readonly categoriesApi = inject(CategoriesApi);
  private readonly clientsApi = inject(ClientsApi);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  // #endregion

  // #region Effects

  loadAssets$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssetsActions.loadAssets),
      switchMap(({ query }) =>
        this.assetsApi.getPaged(query).pipe(
          map((paged) => AssetsActions.loadAssetsSuccess({ paged })),
          catchError((err: unknown) => {
            this.toastService.error(extractApiError(err, 'Failed to load assets.').message);
            return of(AssetsActions.loadAssetsFailure());
          }),
        ),
      ),
    ),
  );

  loadListCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssetsActions.loadListCategories),
      switchMap(() =>
        this.categoriesApi
          .getPaged({ page: 1, pageSize: 100, sortBy: 'name', sortDirection: 'asc' })
          .pipe(
            map((res) => AssetsActions.loadListCategoriesSuccess({ categories: res.items })),
            catchError(() => of(AssetsActions.loadListCategoriesSuccess({ categories: [] }))),
          ),
      ),
    ),
  );

  loadListClients$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssetsActions.loadListClients),
      switchMap(() =>
        this.clientsApi.getDropdown().pipe(
          map((clients) => AssetsActions.loadListClientsSuccess({ clients })),
          catchError(() => of(AssetsActions.loadListClientsSuccess({ clients: [] }))),
        ),
      ),
    ),
  );

  loadFormData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssetsActions.loadFormData),
      switchMap(({ assetId }) =>
        forkJoin({
          catPage: this.categoriesApi.getPaged({
            page: 1,
            pageSize: 100,
            isActive: true,
            sortBy: 'name',
            sortDirection: 'asc',
          }),
          clients: this.clientsApi.getDropdown().pipe(catchError(() => of([]))),
        }).pipe(
          switchMap(({ catPage, clients }) => {
            if (!assetId) {
              return of(
                AssetsActions.loadFormDataSuccess({
                  categories: catPage.items,
                  clients,
                  asset: null,
                }),
              );
            }

            return this.assetsApi.getById(assetId).pipe(
              switchMap((asset) => {
                if (asset.status === 'Retired') {
                  this.toastService.warning('Retired assets cannot be edited.');
                  void this.router.navigate(['/assets', asset.id]);
                  return of(AssetsActions.loadFormDataFailure());
                }

                const existsInActive = catPage.items.some((c) => c.id === asset.categoryId);
                if (existsInActive) {
                  return of(
                    AssetsActions.loadFormDataSuccess({
                      categories: catPage.items,
                      clients,
                      asset,
                    }),
                  );
                }

                // Load inactive category so its template fields still render in edit mode.
                return this.categoriesApi.getById(asset.categoryId).pipe(
                  map((cat) =>
                    AssetsActions.loadFormDataSuccess({
                      categories: [...catPage.items, cat],
                      clients,
                      asset,
                    }),
                  ),
                  catchError(() =>
                    of(
                      AssetsActions.loadFormDataSuccess({
                        categories: catPage.items,
                        clients,
                        asset,
                      }),
                    ),
                  ),
                );
              }),
              catchError((err: unknown) => {
                this.toastService.error(extractApiError(err, 'Failed to load asset.').message);
                void this.router.navigate(['/assets']);
                return of(AssetsActions.loadFormDataFailure());
              }),
            );
          }),
          catchError((err: unknown) => {
            this.toastService.error(extractApiError(err, 'Failed to load categories.').message);
            return of(AssetsActions.loadFormDataFailure());
          }),
        ),
      ),
    ),
  );

  createAsset$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssetsActions.createAsset),
      exhaustMap(({ request, pendingImageFile, redirectToDetail = true }) =>
        this.assetsApi.create(request).pipe(
          switchMap((created) => {
            if (!pendingImageFile) {
              this.toastService.success(`Asset ${created.assetTag} created.`);
              if (redirectToDetail) {
                void this.router.navigate(['/assets', created.id]);
              }
              return of(AssetsActions.createAssetSuccess({ asset: created }));
            }

            return this.assetsApi.uploadImage(created.id, pendingImageFile).pipe(
              map((updated) => {
                this.toastService.success(`Asset ${created.assetTag} created with image.`);
                if (redirectToDetail) {
                  void this.router.navigate(['/assets', created.id]);
                }
                return AssetsActions.createAssetSuccess({ asset: updated });
              }),
              catchError(() => {
                this.toastService.warning(
                  `Asset ${created.assetTag} created, but the image upload failed.`,
                );
                if (redirectToDetail) {
                  void this.router.navigate(['/assets', created.id]);
                }
                return of(AssetsActions.createAssetSuccess({ asset: created }));
              }),
            );
          }),
          catchError((err: unknown) =>
            of(
              AssetsActions.createAssetFailure({
                error: extractApiError(err, 'Failed to create asset.'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  updateAsset$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssetsActions.updateAsset),
      exhaustMap(({ id, request }) =>
        this.assetsApi.update(id, request).pipe(
          map((updated) => {
            this.toastService.success('Asset updated successfully.');
            void this.router.navigate(['/assets', updated.id]);
            return AssetsActions.updateAssetSuccess({ asset: updated });
          }),
          catchError((err: unknown) =>
            of(
              AssetsActions.updateAssetFailure({
                error: extractApiError(err, 'Failed to update asset.'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  uploadImage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssetsActions.uploadImage),
      exhaustMap(({ assetId, file }) =>
        this.assetsApi.uploadImage(assetId, file).pipe(
          map((asset) => {
            this.toastService.success('Asset image updated.');
            return AssetsActions.uploadImageSuccess({ asset });
          }),
          catchError((err: unknown) => {
            this.toastService.error(extractApiError(err, 'Failed to upload image.').message);
            return of(AssetsActions.uploadImageFailure());
          }),
        ),
      ),
    ),
  );

  removeImage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssetsActions.removeImage),
      exhaustMap(({ assetId }) =>
        this.assetsApi.removeImage(assetId).pipe(
          map((asset) => {
            this.toastService.success('Asset image removed.');
            return AssetsActions.removeImageSuccess({ asset });
          }),
          catchError((err: unknown) => {
            this.toastService.error(extractApiError(err, 'Failed to remove image.').message);
            return of(AssetsActions.removeImageFailure());
          }),
        ),
      ),
    ),
  );

  loadAssetDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssetsActions.loadAssetDetail),
      switchMap(({ assetId }) =>
        this.assetsApi.getById(assetId).pipe(
          map((asset) => AssetsActions.loadAssetDetailSuccess({ asset })),
          catchError((err: unknown) =>
            of(
              AssetsActions.loadAssetDetailFailure({
                error: extractApiError(err, 'Failed to load asset details.').message,
              }),
            ),
          ),
        ),
      ),
    ),
  );

  loadDetailRelated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssetsActions.loadAssetDetailSuccess),
      mergeMap(({ asset }) =>
        of(
          AssetsActions.loadFieldTemplate({ categoryId: asset.categoryId }),
          AssetsActions.loadAssetHistory({ assetId: asset.id }),
        ),
      ),
    ),
  );

  loadFieldTemplate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssetsActions.loadFieldTemplate),
      switchMap(({ categoryId }) =>
        this.categoriesApi.getFieldTemplate(categoryId).pipe(
          map((fields) => AssetsActions.loadFieldTemplateSuccess({ fields })),
          catchError(() => of(AssetsActions.loadFieldTemplateSuccess({ fields: [] }))),
        ),
      ),
    ),
  );

  loadAssetHistory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssetsActions.loadAssetHistory),
      switchMap(({ assetId }) =>
        this.assetsApi.getHistory(assetId, { page: 1, pageSize: 100 }).pipe(
          map((res) => AssetsActions.loadAssetHistorySuccess({ history: res.items })),
          catchError(() => of(AssetsActions.loadAssetHistoryFailure())),
        ),
      ),
    ),
  );

  loadAssetAssignments$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssetsActions.loadAssetAssignments),
      switchMap(({ assetId, request }) =>
        this.assetsApi.getAssignments(assetId, request).pipe(
          map((assignments) => AssetsActions.loadAssetAssignmentsSuccess({ assignments })),
          catchError(() => of(AssetsActions.loadAssetAssignmentsFailure())),
        ),
      ),
    ),
  );

  sendToRepair$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssetsActions.sendToRepair),
      exhaustMap(({ id, request }) =>
        this.assetsApi.sendToRepair(id, request).pipe(
          map((asset) => {
            this.toastService.success('Asset sent to repair.');
            return AssetsActions.sendToRepairSuccess({ asset });
          }),
          catchError((err: unknown) =>
            of(
              AssetsActions.sendToRepairFailure({
                error: extractApiError(err, 'Failed to send asset to repair.'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  markRepaired$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssetsActions.markRepaired),
      exhaustMap(({ id, request }) =>
        this.assetsApi.markRepaired(id, request).pipe(
          map((asset) => {
            this.toastService.success('Asset marked as repaired.');
            return AssetsActions.markRepairedSuccess({ asset });
          }),
          catchError((err: unknown) =>
            of(
              AssetsActions.markRepairedFailure({
                error: extractApiError(err, 'Failed to mark asset as repaired.'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  retireAsset$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssetsActions.retireAsset),
      exhaustMap(({ id, request }) =>
        this.assetsApi.retire(id, request).pipe(
          map((asset) => {
            this.toastService.success('Asset retired.');
            return AssetsActions.retireAssetSuccess({ asset });
          }),
          catchError((err: unknown) =>
            of(
              AssetsActions.retireAssetFailure({
                error: extractApiError(err, 'Failed to retire asset.'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  deleteAsset$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssetsActions.deleteAsset),
      exhaustMap(({ id }) =>
        this.assetsApi.delete(id).pipe(
          map((message) => {
            this.toastService.success(message || 'Asset deleted.');
            void this.router.navigate(['/assets']);
            return AssetsActions.deleteAssetSuccess();
          }),
          catchError((err: unknown) => {
            this.toastService.error(extractApiError(err, 'Failed to delete asset.').message);
            return of(AssetsActions.deleteAssetFailure());
          }),
        ),
      ),
    ),
  );

  // #endregion
}
