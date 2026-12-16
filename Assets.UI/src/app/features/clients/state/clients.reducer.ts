// NgRx feature reducer for client directory, client detail, held assets, and dialog states.

import { createFeature, createReducer, on } from '@ngrx/store';
import {
  AssetListDto,
  ClientDetailDto,
  ClientFilterRequest,
  ClientListDto,
  OperationStatus,
  PagedResult,
} from '../../../core/models';
import { AuthActions } from '../../../core/state/auth/auth.actions';
import { ParsedApiError } from '../../../shared/utils/error.util';
import { buildQueryCacheKey, CachedEntry } from '../../../shared/utils/query-cache.util';
import { AssetsActions } from '../../assets/state/assets.actions';
import { AssignmentsActions } from '../../assignments/state/assignments.actions';
import { ClientsActions } from './clients.actions';

export interface ClientsState {
  paged: PagedResult<ClientListDto> | null;
  query: ClientFilterRequest | null;
  activeQueryKey: string | null;
  listCache: Record<string, CachedEntry<PagedResult<ClientListDto>>>;
  loading: boolean;
  detail: ClientDetailDto | null;
  detailAssets: PagedResult<AssetListDto> | null;
  detailLoading: boolean;
  detailAssetsLoading: boolean;
  detailError: string | null;
  saveStatus: OperationStatus;
  saveError: ParsedApiError | null;
  lastSavedClient: ClientDetailDto | null;
  deactivateStatus: OperationStatus;
}

const initialState: ClientsState = {
  paged: null,
  query: null,
  activeQueryKey: null,
  listCache: {},
  loading: true,
  detail: null,
  detailAssets: null,
  detailLoading: false,
  detailAssetsLoading: false,
  detailError: null,
  saveStatus: 'idle',
  saveError: null,
  lastSavedClient: null,
  deactivateStatus: 'idle',
};

export const clientsFeature = createFeature({
  name: 'clients',
  reducer: createReducer(
    initialState,
    on(AuthActions.logout, () => initialState),
    on(ClientsActions.loadClients, (state, { query }) => {
      const key = buildQueryCacheKey(query);
      const cached = state.listCache[key];
      return {
        ...state,
        query,
        activeQueryKey: key,
        paged: cached ? cached.data : null,
        loading: !cached,
      };
    }),
    on(ClientsActions.loadClientsSuccess, (state, { key, paged, loadedAt }) => ({
      ...state,
      listCache: {
        ...state.listCache,
        [key]: { data: paged, loadedAt },
      },
      ...(state.activeQueryKey === key ? { paged, loading: false } : {}),
    })),
    on(ClientsActions.loadClientsFailure, (state, { key }) =>
      state.activeQueryKey === key ? { ...state, loading: false } : state,
    ),
    on(ClientsActions.clearDetail, (state) => ({
      ...state,
      detail: null,
      detailAssets: null,
      detailLoading: true,
      detailAssetsLoading: false,
      detailError: null,
    })),
    on(ClientsActions.loadClientDetail, (state) => ({
      ...state,
      detailLoading: true,
      detailError: null,
    })),
    on(ClientsActions.loadClientDetailSuccess, (state, { client, assets }) => ({
      ...state,
      detail: client,
      detailAssets: assets,
      detailLoading: false,
      detailAssetsLoading: false,
    })),
    on(ClientsActions.loadClientDetailFailure, (state, { error }) => ({
      ...state,
      detailLoading: false,
      detailAssetsLoading: false,
      detailError: error,
    })),
    on(ClientsActions.loadClientAssetsPage, (state) => ({
      ...state,
      detailAssetsLoading: true,
    })),
    on(ClientsActions.loadClientAssetsPageSuccess, (state, { assets }) => ({
      ...state,
      detailAssets: assets,
      detailAssetsLoading: false,
    })),
    on(ClientsActions.loadClientAssetsPageFailure, (state) => ({
      ...state,
      detailAssetsLoading: false,
    })),
    on(ClientsActions.createClient, ClientsActions.updateClient, (state) => ({
      ...state,
      saveStatus: 'pending',
      saveError: null,
      lastSavedClient: null,
    })),
    on(
      ClientsActions.createClientSuccess,
      ClientsActions.updateClientSuccess,
      (state, { client }) => ({
        ...state,
        listCache: {},
        detail: state.detail?.id === client.id ? client : state.detail,
        saveStatus: 'succeeded',
        saveError: null,
        lastSavedClient: client,
      }),
    ),
    on(
      ClientsActions.createClientFailure,
      ClientsActions.updateClientFailure,
      (state, { error }) => ({
        ...state,
        saveStatus: 'failed',
        saveError: error,
      }),
    ),
    on(ClientsActions.deactivateClient, (state) => ({
      ...state,
      deactivateStatus: 'pending',
    })),
    on(ClientsActions.deactivateClientSuccess, (state) => ({
      ...state,
      listCache: {},
      deactivateStatus: 'succeeded',
    })),
    on(ClientsActions.deactivateClientFailure, (state) => ({
      ...state,
      deactivateStatus: 'failed',
    })),
    on(ClientsActions.resetSaveStatus, (state) => ({
      ...state,
      saveStatus: 'idle',
      saveError: null,
      lastSavedClient: null,
    })),
    on(ClientsActions.resetDeactivateStatus, (state) => ({
      ...state,
      deactivateStatus: 'idle',
    })),
    on(
      AssetsActions.createAssetSuccess,
      AssetsActions.updateAssetSuccess,
      AssetsActions.deleteAssetSuccess,
      AssignmentsActions.assignAssetSuccess,
      AssignmentsActions.returnAssetSuccess,
      (state) => ({
        ...state,
        listCache: {},
      }),
    ),
  ),
});
