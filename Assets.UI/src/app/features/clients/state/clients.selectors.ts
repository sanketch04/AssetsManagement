// Selectors exposing client directory data, detail overview, assets, and mutation states.

import { clientsFeature } from './clients.reducer';

export const selectClientsPaged = clientsFeature.selectPaged;
export const selectClientsLoading = clientsFeature.selectLoading;
export const selectClientDetail = clientsFeature.selectDetail;
export const selectClientDetailAssets = clientsFeature.selectDetailAssets;
export const selectClientDetailLoading = clientsFeature.selectDetailLoading;
export const selectClientDetailAssetsLoading = clientsFeature.selectDetailAssetsLoading;
export const selectClientDetailError = clientsFeature.selectDetailError;
export const selectClientSaveStatus = clientsFeature.selectSaveStatus;
export const selectClientSaveError = clientsFeature.selectSaveError;
export const selectLastSavedClient = clientsFeature.selectLastSavedClient;
export const selectClientDeactivateStatus = clientsFeature.selectDeactivateStatus;
