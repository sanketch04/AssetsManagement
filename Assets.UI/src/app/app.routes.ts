import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { roleGuard } from './core/guards/role.guard';
import { unsavedChangesGuard } from './core/guards/unsaved-changes.guard';
import { ShellComponent } from './layout/shell/shell.component';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'assets',
        loadComponent: () =>
          import('./features/assets/assets-list/assets-list.component').then(
            (m) => m.AssetsListComponent,
          ),
      },
      {
        path: 'assets/new',
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./features/assets/asset-form/asset-form.component').then(
            (m) => m.AssetFormComponent,
          ),
      },
      {
        path: 'assets/:id/edit',
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./features/assets/asset-form/asset-form.component').then(
            (m) => m.AssetFormComponent,
          ),
      },
      {
        path: 'assets/:id',
        loadComponent: () =>
          import('./features/assets/asset-detail/asset-detail.component').then(
            (m) => m.AssetDetailComponent,
          ),
      },
      {
        path: 'assignments',
        loadComponent: () =>
          import('./features/assignments/assignments.component').then(
            (m) => m.AssignmentsComponent,
          ),
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./features/categories/categories.component').then((m) => m.CategoriesComponent),
      },
      {
        path: 'employees',
        loadComponent: () =>
          import('./features/employees/employees-list/employees-list.component').then(
            (m) => m.EmployeesListComponent,
          ),
      },
      {
        path: 'employees/:id',
        loadComponent: () =>
          import('./features/employees/employee-detail/employee-detail.component').then(
            (m) => m.EmployeeDetailComponent,
          ),
      },
      {
        path: 'users',
        canActivate: [roleGuard('SuperAdmin')],
        loadComponent: () =>
          import('./features/users/users.component').then((m) => m.UsersComponent),
      },
    ],
  },
  {
    path: '**',
    loadComponent: () =>
      import('./shared/components/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];
