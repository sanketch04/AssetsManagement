// NgRx feature state and reducer for asset list, form, detail view, timeline, assignments, and lifecycle actions.

import { createFeature, createReducer, on } from '@ngrx/store';
import {
  AssetAssignmentDto,
  AssetDetailDto,
  AssetFilterRequest,
  AssetHistoryDto,
  AssetListDto,
  CategoryDto,
  CategoryFieldDefinitionDto,
  ClientLookupDto,
  OperationStatus,
  PagedResult,
} from '../../../core/models';
import { AuthActions } from '../../../core/state/auth/auth.actions';
import { ReferenceActions } from '../../../core/state/reference/reference.actions';
import { ScopeActions } from '../../../core/state/scope/scope.actions';
import { ParsedApiError } from '../../../shared/utils/error.util';
import { buildQueryCacheKey, CachedEntry } from '../../../shared/utils/query-cache.util';
import { AssignmentsActions } from '../../assignments/state/assignments.actions';
import { CategoriesActions } from '../../categories/state/categories.actions';
import { ClientsActions } from '../../clients/state/clients.actions';
import { AssetsActions } from './assets.actions';

export interface AssetsState {
  paged: PagedResult<AssetListDto> | null;
  query: AssetFilterRequest | null;
  activeQueryKey: string | null;
  listCache: Record<string, CachedEntry<PagedResult<AssetListDto>>>;
  listLoading: boolean;
  categories: CategoryDto[];
  categoriesLoaded: boolean;
  clients: ClientLookupDto[];
  formLoading: boolean;
  formReady: boolean;
  loadedAsset: AssetDetailDto | null;
  formSaveStatus: OperationStatus;
  formSaveError: ParsedApiError | null;
  imageBusy: boolean;
  imageStatus: OperationStatus;
  detailAsset: AssetDetailDto | null;
  detailLoading: boolean;
  detailError: string | null;
  templateFields: CategoryFieldDefinitionDto[];
  history: AssetHistoryDto[];
  historyLoading: boolean;
  assetAssignments: PagedResult<AssetAssignmentDto> | null;
  assignmentsLoading: boolean;
  actionStatus: OperationStatus;
  actionError: ParsedApiError | null;
  deleteStatus: OperationStatus;
}

const initialState: AssetsState = {
  paged: null,
  query: null,
  activeQueryKey: null,
  listCache: {},
  listLoading: true,
  categories: [],
  categoriesLoaded: false,
  clients: [],
  formLoading: true,
  formReady: false,
  loadedAsset: null,
  formSaveStatus: 'idle',
  formSaveError: null,
  imageBusy: false,
  imageStatus: 'idle',
  detailAsset: null,
  detailLoading: true,
  detailError: null,
  templateFields: [],
  history: [],
  historyLoading: false,
  assetAssignments: null,
  assignmentsLoading: false,
  actionStatus: 'idle',
  actionError: null,
  deleteStatus: 'idle',
};

export const assetsFeature = createFeature({
  name: 'assets',
  reducer: createReducer(
    initialState,
    on(AuthActions.logout, () => initialState),
    on(ScopeActions.setScope, (state) => ({
      ...state,
      paged: null,
      activeQueryKey: null,
      listLoading: true,
    })),
    on(AssetsActions.loadAssets, (state, { query }) => {
      const key = buildQueryCacheKey(query);
      const cached = state.listCache[key];
      return {
        ...state,
        query,
        activeQueryKey: key,
        paged: cached ? cached.data : null,
        listLoading: !cached,
      };
    }),
    on(AssetsActions.loadAssetsSuccess, (state, { key, paged, loadedAt }) => ({
      ...state,
      listCache: {
        ...state.listCache,
        [key]: { data: paged, loadedAt },
      },
      ...(state.activeQueryKey === key ? { paged, listLoading: false } : {}),
    })),
    on(AssetsActions.loadAssetsFailure, (state, { key }) =>
      state.activeQueryKey === key ? { ...state, listLoading: false } : state,
    ),
    on(AssetsActions.loadListCategoriesSuccess, (state, { categories }) => ({
      ...state,
      categories,
      categoriesLoaded: true,
    })),
    on(AssetsActions.loadListClientsSuccess, (state, { clients }) => ({
      ...state,
      clients,
    })),
    on(ReferenceActions.loadClientsSuccess, (state, { clients }) => ({
      ...state,
      clients,
    })),
    on(AssetsActions.clearFormState, (state) => ({
      ...state,
      formLoading: true,
      formReady: false,
      loadedAsset: null,
      formSaveStatus: 'idle',
      formSaveError: null,
      imageBusy: false,
      imageStatus: 'idle',
    })),
    on(AssetsActions.loadFormData, (state) => ({
      ...state,
      formLoading: true,
      formReady: false,
    })),
    on(AssetsActions.loadFormDataSuccess, (state, { categories, clients, asset }) => ({
      ...state,
      categories,
      clients,
      loadedAsset: asset,
      formLoading: false,
      formReady: true,
    })),
    on(AssetsActions.loadFormDataFailure, (state) => ({
      ...state,
      formLoading: false,
      formReady: false,
    })),
    on(AssetsActions.createAsset, AssetsActions.updateAsset, (state) => ({
      ...state,
      formSaveStatus: 'pending',
      formSaveError: null,
    })),
    on(AssetsActions.createAssetSuccess, AssetsActions.updateAssetSuccess, (state, { asset }) => ({
      ...state,
      loadedAsset: asset,
      formSaveStatus: 'succeeded',
      formSaveError: null,
    })),
    on(AssetsActions.createAssetFailure, AssetsActions.updateAssetFailure, (state, { error }) => ({
      ...state,
      formSaveStatus: 'failed',
      formSaveError: error,
    })),
    on(AssetsActions.uploadImage, AssetsActions.removeImage, (state) => ({
      ...state,
      imageBusy: true,
      imageStatus: 'pending',
    })),
    on(AssetsActions.uploadImageSuccess, AssetsActions.removeImageSuccess, (state, { asset }) => ({
      ...state,
      loadedAsset: asset,
      imageBusy: false,
      imageStatus: 'succeeded',
    })),
    on(AssetsActions.uploadImageFailure, AssetsActions.removeImageFailure, (state) => ({
      ...state,
      imageBusy: false,
      imageStatus: 'failed',
    })),
    on(AssetsActions.resetImageStatus, (state) => ({
      ...state,
      imageStatus: 'idle',
    })),
    on(AssetsActions.clearDetailState, (state) => ({
      ...state,
      detailAsset: null,
      detailLoading: true,
      detailError: null,
      templateFields: [],
      history: [],
      historyLoading: false,
      assetAssignments: null,
      assignmentsLoading: false,
      actionStatus: 'idle',
      actionError: null,
      deleteStatus: 'idle',
    })),
    on(AssetsActions.loadAssetDetail, (state) => ({
      ...state,
      detailLoading: true,
      detailError: null,
    })),
    on(AssetsActions.loadAssetDetailSuccess, (state, { asset }) => ({
      ...state,
      detailAsset: asset,
      detailLoading: false,
    })),
    on(AssetsActions.loadAssetDetailFailure, (state, { error }) => ({
      ...state,
      detailLoading: false,
      detailError: error,
    })),
    on(AssetsActions.loadFieldTemplateSuccess, (state, { fields }) => ({
      ...state,
      templateFields: fields,
    })),
    on(AssetsActions.loadAssetHistory, (state) => ({
      ...state,
      historyLoading: true,
    })),
    on(AssetsActions.loadAssetHistorySuccess, (state, { history }) => ({
      ...state,
      history,
      historyLoading: false,
    })),
    on(AssetsActions.loadAssetHistoryFailure, (state) => ({
      ...state,
      historyLoading: false,
    })),
    on(AssetsActions.loadAssetAssignments, (state) => ({
      ...state,
      assignmentsLoading: true,
    })),
    on(AssetsActions.loadAssetAssignmentsSuccess, (state, { assignments }) => ({
      ...state,
      assetAssignments: assignments,
      assignmentsLoading: false,
    })),
    on(AssetsActions.loadAssetAssignmentsFailure, (state) => ({
      ...state,
      assignmentsLoading: false,
    })),
    on(
      AssetsActions.sendToRepair,
      AssetsActions.markRepaired,
      AssetsActions.retireAsset,
      (state) => ({
        ...state,
        actionStatus: 'pending',
        actionError: null,
      }),
    ),
    on(
      AssetsActions.sendToRepairSuccess,
      AssetsActions.markRepairedSuccess,
      AssetsActions.retireAssetSuccess,
      (state) => ({
        ...state,
        actionStatus: 'succeeded',
        actionError: null,
      }),
    ),
    on(
      AssetsActions.sendToRepairFailure,
      AssetsActions.markRepairedFailure,
      AssetsActions.retireAssetFailure,
      (state, { error }) => ({
        ...state,
        actionStatus: 'failed',
        actionError: error,
      }),
    ),
    on(AssetsActions.deleteAsset, (state) => ({
      ...state,
      deleteStatus: 'pending',
    })),
    on(AssetsActions.deleteAssetSuccess, (state) => ({
      ...state,
      deleteStatus: 'succeeded',
    })),
    on(AssetsActions.deleteAssetFailure, (state) => ({
      ...state,
      deleteStatus: 'failed',
    })),
    on(AssetsActions.resetActionStatus, (state) => ({
      ...state,
      actionStatus: 'idle',
      actionError: null,
    })),
    on(AssetsActions.resetDeleteStatus, (state) => ({
      ...state,
      deleteStatus: 'idle',
    })),
    on(
      AssetsActions.createAssetSuccess,
      AssetsActions.updateAssetSuccess,
      AssetsActions.uploadImageSuccess,
      AssetsActions.removeImageSuccess,
      AssetsActions.sendToRepairSuccess,
      AssetsActions.markRepairedSuccess,
      AssetsActions.retireAssetSuccess,
      AssetsActions.deleteAssetSuccess,
      AssignmentsActions.assignAssetSuccess,
      AssignmentsActions.returnAssetSuccess,
      (state) => ({
        ...state,
        listCache: {},
      }),
    ),
    on(
      CategoriesActions.createCategorySuccess,
      CategoriesActions.updateCategorySuccess,
      CategoriesActions.deactivateCategorySuccess,
      (state) => ({
        ...state,
        listCache: {},
        categoriesLoaded: false,
      }),
    ),
    on(
      ClientsActions.createClientSuccess,
      ClientsActions.updateClientSuccess,
      ClientsActions.deactivateClientSuccess,
      (state) => ({
        ...state,
        listCache: {},
        clients: [],
      }),
    ),
  ),
});
