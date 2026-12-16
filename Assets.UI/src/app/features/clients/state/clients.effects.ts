// Side effects for Clients: API calls through ClientsApi and AssetsApi, plus notification toasts.

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, forkJoin, map, of, switchMap } from 'rxjs';
import { AssetsApi } from '../../../core/api/assets.api';
import { ClientsApi } from '../../../core/api/clients.api';
import { ASSET_SCOPE } from '../../../core/models';
import { ToastService } from '../../../core/services/toast.service';
import { ReferenceActions } from '../../../core/state/reference/reference.actions';
import { extractApiError } from '../../../shared/utils/error.util';
import { buildQueryCacheKey } from '../../../shared/utils/query-cache.util';
import { ClientsActions } from './clients.actions';

@Injectable()
export class ClientsEffects {
  // #region Fields

  private readonly actions$ = inject(Actions);
  private readonly clientsApi = inject(ClientsApi);
  private readonly assetsApi = inject(AssetsApi);
  private readonly toastService = inject(ToastService);

  // #endregion

  // #region Effects

  loadClients$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ClientsActions.loadClients),
      switchMap(({ query }) => {
        const key = buildQueryCacheKey(query);
        return this.clientsApi.getPaged(query).pipe(
          map((paged) =>
            ClientsActions.loadClientsSuccess({
              key,
              paged,
              loadedAt: Date.now(),
            }),
          ),
          catchError((err: unknown) => {
            this.toastService.error(extractApiError(err, 'Failed to load clients.').message);
            return of(ClientsActions.loadClientsFailure({ key }));
          }),
        );
      }),
    ),
  );

  loadClientDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ClientsActions.loadClientDetail),
      switchMap(({ clientId, assetsRequest }) =>
        forkJoin({
          client: this.clientsApi.getById(clientId),
          assets: this.assetsApi.getPaged({
            scope: ASSET_SCOPE.Client,
            clientId,
            page: assetsRequest?.page ?? 1,
            pageSize: assetsRequest?.pageSize ?? 20,
            sortBy: 'createdon',
            sortDirection: 'desc',
          }),
        }).pipe(
          map(({ client, assets }) =>
            ClientsActions.loadClientDetailSuccess({ client, assets }),
          ),
          catchError((err: unknown) =>
            of(
              ClientsActions.loadClientDetailFailure({
                error: extractApiError(err, 'Client not found.').message,
              }),
            ),
          ),
        ),
      ),
    ),
  );

  loadClientAssetsPage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ClientsActions.loadClientAssetsPage),
      switchMap(({ clientId, request }) =>
        this.assetsApi
          .getPaged({
            scope: ASSET_SCOPE.Client,
            clientId,
            page: request.page ?? 1,
            pageSize: request.pageSize ?? 20,
            sortBy: 'createdon',
            sortDirection: 'desc',
          })
          .pipe(
            map((assets) => ClientsActions.loadClientAssetsPageSuccess({ assets })),
            catchError((err: unknown) => {
              this.toastService.error(
                extractApiError(err, 'Failed to load client assets.').message,
              );
              return of(ClientsActions.loadClientAssetsPageFailure());
            }),
          ),
      ),
    ),
  );

  createClient$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ClientsActions.createClient),
      exhaustMap(({ request }) =>
        this.clientsApi.create(request).pipe(
          switchMap((client) => {
            this.toastService.success(`Client ${client.code} created.`);
            return of(
              ClientsActions.createClientSuccess({ client }),
              ReferenceActions.invalidateClients(),
            );
          }),
          catchError((err: unknown) =>
            of(
              ClientsActions.createClientFailure({
                error: extractApiError(err, 'Failed to save client.'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  updateClient$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ClientsActions.updateClient),
      exhaustMap(({ id, request }) =>
        this.clientsApi.update(id, request).pipe(
          switchMap((client) => {
            this.toastService.success('Client updated successfully.');
            return of(
              ClientsActions.updateClientSuccess({ client }),
              ReferenceActions.invalidateClients(),
            );
          }),
          catchError((err: unknown) =>
            of(
              ClientsActions.updateClientFailure({
                error: extractApiError(err, 'Failed to save client.'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  deactivateClient$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ClientsActions.deactivateClient),
      exhaustMap(({ id }) =>
        this.clientsApi.deactivate(id).pipe(
          switchMap(() => {
            this.toastService.success('Client deactivated.');
            return of(
              ClientsActions.deactivateClientSuccess(),
              ReferenceActions.invalidateClients(),
            );
          }),
          catchError((err: unknown) => {
            this.toastService.error(
              extractApiError(err, 'Failed to deactivate client.').message,
            );
            return of(ClientsActions.deactivateClientFailure());
          }),
        ),
      ),
    ),
  );

  // #endregion
}
