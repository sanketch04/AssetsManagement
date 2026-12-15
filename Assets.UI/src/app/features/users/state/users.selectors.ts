// Selectors exposing users list data, loading state, and user dialog operation status.

import { usersFeature } from './users.reducer';

export const selectUsersPaged = usersFeature.selectPaged;
export const selectUsersLoading = usersFeature.selectLoading;
export const selectUserSaveStatus = usersFeature.selectSaveStatus;
export const selectUserSaveError = usersFeature.selectSaveError;
export const selectLastSavedUser = usersFeature.selectLastSavedUser;
export const selectUserPasswordStatus = usersFeature.selectPasswordStatus;
export const selectUserPasswordError = usersFeature.selectPasswordError;
export const selectUserDeactivateStatus = usersFeature.selectDeactivateStatus;
