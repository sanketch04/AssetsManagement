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
import { ParsedApiError } from '../../../shared/utils/error.util';
import { ClientsActions } from './clients.actions';

export interface ClientsState {
  paged: PagedResult<ClientListDto> | null;
  query: ClientFilterRequest | null;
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
    on(ClientsActions.loadClients, (state, { query }) => ({
      ...state,
      query,
      loading: true,
    })),
    on(ClientsActions.loadClientsSuccess, (state, { paged }) => ({
      ...state,
      paged,
      loading: false,
    })),
    on(ClientsActions.loadClientsFailure, (state) => ({
      ...state,
      loading: false,
    })),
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
  ),
});
