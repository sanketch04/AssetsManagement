// Selectors exposing asset list, form state, detail view, timeline, assignments, and lifecycle statuses.

import { assetsFeature } from './assets.reducer';

export const selectAssetsPaged = assetsFeature.selectPaged;
export const selectAssetsListLoading = assetsFeature.selectListLoading;
export const selectAssetCategories = assetsFeature.selectCategories;
export const selectAssetCategoriesLoaded = assetsFeature.selectCategoriesLoaded;
export const selectAssetClients = assetsFeature.selectClients;
export const selectAssetFormLoading = assetsFeature.selectFormLoading;
export const selectAssetFormReady = assetsFeature.selectFormReady;
export const selectLoadedAsset = assetsFeature.selectLoadedAsset;
export const selectAssetFormSaveStatus = assetsFeature.selectFormSaveStatus;
export const selectAssetFormSaveError = assetsFeature.selectFormSaveError;
export const selectAssetImageBusy = assetsFeature.selectImageBusy;
export const selectAssetImageStatus = assetsFeature.selectImageStatus;
export const selectDetailAsset = assetsFeature.selectDetailAsset;
export const selectDetailLoading = assetsFeature.selectDetailLoading;
export const selectDetailError = assetsFeature.selectDetailError;
export const selectAssetTemplateFields = assetsFeature.selectTemplateFields;
export const selectAssetHistory = assetsFeature.selectHistory;
export const selectAssetHistoryLoading = assetsFeature.selectHistoryLoading;
export const selectAssetAssignments = assetsFeature.selectAssetAssignments;
export const selectAssetAssignmentsLoading = assetsFeature.selectAssignmentsLoading;
export const selectAssetActionStatus = assetsFeature.selectActionStatus;
export const selectAssetActionError = assetsFeature.selectActionError;
export const selectAssetDeleteStatus = assetsFeature.selectDeleteStatus;
