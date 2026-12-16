// NgRx actions for loading assignments, employee dropdowns, issuing assets, and returning assets.

import { createActionGroup, emptyProps, props } from '@ngrx/store';
import {
  AssetAssignmentDto,
  AssignAssetDto,
  AssignmentFilterRequest,
  EmployeeLookupDto,
  PagedResult,
  ReturnAssetDto,
} from '../../../core/models';
import { ParsedApiError } from '../../../shared/utils/error.util';

export const AssignmentsActions = createActionGroup({
  source: 'Assignments',
  events: {
    'Load Assignments': props<{ query: AssignmentFilterRequest }>(),
    'Load Assignments Success': props<{
      key: string;
      paged: PagedResult<AssetAssignmentDto>;
      loadedAt: number;
    }>(),
    'Load Assignments Failure': props<{ key: string }>(),
    'Load Employee Dropdown': props<{ notifyOnError?: boolean }>(),
    'Load Employee Dropdown Success': props<{ employees: EmployeeLookupDto[] }>(),
    'Load Employee Dropdown Failure': emptyProps(),
    'Assign Asset': props<{ request: AssignAssetDto }>(),
    'Assign Asset Success': props<{ assignment: AssetAssignmentDto }>(),
    'Assign Asset Failure': props<{ error: ParsedApiError }>(),
    'Return Asset': props<{ assignmentId: number; request: ReturnAssetDto }>(),
    'Return Asset Success': props<{ assignment: AssetAssignmentDto }>(),
    'Return Asset Failure': props<{ error: ParsedApiError }>(),
    'Reset Operation Status': emptyProps(),
  },
});
