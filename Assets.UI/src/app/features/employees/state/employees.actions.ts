// NgRx actions for loading, searching, inspecting, creating, updating, and deactivating employees.

import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { EmployeeFilterRequest } from '../../../core/api/employees.api';
import {
  CreateEmployeeDto,
  EmployeeAssetOverviewDto,
  EmployeeDto,
  EmployeeLookupDto,
  PagedResult,
  UpdateEmployeeDto,
} from '../../../core/models';
import { ParsedApiError } from '../../../shared/utils/error.util';

export const EmployeesActions = createActionGroup({
  source: 'Employees',
  events: {
    'Load Employees': props<{ query: EmployeeFilterRequest }>(),
    'Load Employees Success': props<{
      key: string;
      paged: PagedResult<EmployeeDto>;
      loadedAt: number;
    }>(),
    'Load Employees Failure': props<{ key: string }>(),
    'Load Dropdown': props<{ notifyOnError?: boolean }>(),
    'Load Dropdown Success': props<{ employees: EmployeeLookupDto[] }>(),
    'Load Dropdown Failure': emptyProps(),
    'Search Employees': props<{ query: string }>(),
    'Search Employees Success': props<{ employees: EmployeeLookupDto[] }>(),
    'Search Employees Failure': emptyProps(),
    'Clear Overview': emptyProps(),
    'Load Overview': props<{ employeeId: number }>(),
    'Load Overview Success': props<{ overview: EmployeeAssetOverviewDto }>(),
    'Load Overview Failure': props<{ error: string }>(),
    'Create Employee': props<{ request: CreateEmployeeDto }>(),
    'Create Employee Success': props<{ employee: EmployeeDto }>(),
    'Create Employee Failure': props<{ error: ParsedApiError }>(),
    'Update Employee': props<{ id: number; request: UpdateEmployeeDto }>(),
    'Update Employee Success': props<{ employee: EmployeeDto }>(),
    'Update Employee Failure': props<{ error: ParsedApiError }>(),
    'Deactivate Employee': props<{ id: number }>(),
    'Deactivate Employee Success': emptyProps(),
    'Deactivate Employee Failure': emptyProps(),
    'Reset Save Status': emptyProps(),
    'Reset Deactivate Status': emptyProps(),
  },
});
