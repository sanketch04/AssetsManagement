import { Routes } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { EmployeesEffects } from './state/employees.effects';
import { employeesFeature } from './state/employees.reducer';

export const EMPLOYEES_ROUTES: Routes = [
  {
    path: '',
    providers: [provideState(employeesFeature), provideEffects(EmployeesEffects)],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/employees-list/employees-list.component').then(
            (m) => m.EmployeesListComponent,
          ),
      },
      {
        path: ':id',
        loadComponent: () =>
          import('./pages/employee-detail/employee-detail.component').then(
            (m) => m.EmployeeDetailComponent,
          ),
      },
    ],
  },
];
