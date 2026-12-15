// Selectors exposing paged assignments, employee dropdown options, and issue/return mutation state.

import { assignmentsFeature } from './assignments.reducer';

export const selectAssignmentsPaged = assignmentsFeature.selectPaged;
export const selectAssignmentsLoading = assignmentsFeature.selectLoading;
export const selectAssignmentEmployees = assignmentsFeature.selectEmployees;
export const selectAssignmentOperationStatus = assignmentsFeature.selectOperationStatus;
export const selectAssignmentOperationError = assignmentsFeature.selectOperationError;
