import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Ban, Eye, LucideAngularModule, Pencil, Plus, Search } from 'lucide-angular';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { EmployeesApi } from '../../../core/api/employees.api';
import { EmployeeDto, PagedResult } from '../../../core/models';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { extractApiError } from '../../../shared/utils/error.util';
import { EmployeeFormModalComponent } from '../employee-form-modal/employee-form-modal.component';

@Component({
  selector: 'app-employees-list',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    PageHeaderComponent,
    SkeletonComponent,
    EmptyStateComponent,
    PaginationComponent,
    ConfirmDialogComponent,
    EmployeeFormModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './employees-list.component.html',
})
export class EmployeesListComponent implements OnInit, OnDestroy {
  // #region Fields

  protected readonly Plus = Plus;
  protected readonly Search = Search;
  protected readonly Eye = Eye;
  protected readonly Pencil = Pencil;
  protected readonly Ban = Ban;

  private readonly employeesApi = inject(EmployeesApi);
  private readonly toastService = inject(ToastService);

  private readonly search$ = new Subject<string>();
  private readonly department$ = new Subject<string>();
  private subs = new Subscription();

  protected readonly paged = signal<PagedResult<EmployeeDto> | null>(null);
  protected readonly loading = signal(true);
  protected readonly page = signal(1);
  protected readonly pageSize = signal(20);
  protected readonly searchText = signal('');
  protected readonly departmentFilter = signal('');
  protected readonly activeFilter = signal<'all' | 'true' | 'false'>('all');

  protected readonly modalOpen = signal(false);
  protected readonly editingEmployee = signal<EmployeeDto | null>(null);
  protected readonly deactivateTarget = signal<EmployeeDto | null>(null);
  protected readonly deactivating = signal(false);

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.subs.add(
      this.search$.pipe(debounceTime(300), distinctUntilChanged()).subscribe((term) => {
        this.searchText.set(term);
        this.page.set(1);
        this.loadEmployees();
      }),
    );

    this.subs.add(
      this.department$.pipe(debounceTime(300), distinctUntilChanged()).subscribe((dept) => {
        this.departmentFilter.set(dept);
        this.page.set(1);
        this.loadEmployees();
      }),
    );

    this.loadEmployees();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  protected onSearchInput(event: Event): void {
    this.search$.next((event.target as HTMLInputElement).value);
  }

  protected onDepartmentInput(event: Event): void {
    this.department$.next((event.target as HTMLInputElement).value);
  }

  protected onActiveFilterChange(event: Event): void {
    this.activeFilter.set((event.target as HTMLSelectElement).value as 'all' | 'true' | 'false');
    this.page.set(1);
    this.loadEmployees();
  }

  protected clearFilters(): void {
    this.searchText.set('');
    this.departmentFilter.set('');
    this.activeFilter.set('all');
    this.page.set(1);
    this.loadEmployees();
  }

  protected onPageChange(nextPage: number): void {
    this.page.set(nextPage);
    this.loadEmployees();
  }

  protected onPageSizeChange(nextSize: number): void {
    this.pageSize.set(nextSize);
    this.page.set(1);
    this.loadEmployees();
  }

  protected openCreate(): void {
    this.editingEmployee.set(null);
    this.modalOpen.set(true);
  }

  protected openEdit(employee: EmployeeDto): void {
    this.editingEmployee.set(employee);
    this.modalOpen.set(true);
  }

  protected onModalSaved(): void {
    this.modalOpen.set(false);
    this.loadEmployees();
  }

  protected confirmDeactivate(employee: EmployeeDto): void {
    this.deactivateTarget.set(employee);
  }

  protected onConfirmDeactivate(): void {
    const target = this.deactivateTarget();
    if (!target) {
      return;
    }

    this.deactivating.set(true);
    this.employeesApi.deactivate(target.id).subscribe({
      next: (message) => {
        this.deactivating.set(false);
        this.deactivateTarget.set(null);
        this.toastService.success(message || 'Employee deactivated.');
        this.loadEmployees();
      },
      error: (err: unknown) => {
        this.deactivating.set(false);
        this.deactivateTarget.set(null);
        this.toastService.error(extractApiError(err, 'Failed to deactivate employee.').message);
      },
    });
  }

  // #endregion

  // #region Private Methods

  private loadEmployees(): void {
    this.loading.set(true);
    const activeVal = this.activeFilter();
    const isActive = activeVal === 'all' ? undefined : activeVal === 'true';

    this.employeesApi
      .getPaged({
        page: this.page(),
        pageSize: this.pageSize(),
        search: this.searchText().trim() || undefined,
        department: this.departmentFilter().trim() || undefined,
        isActive,
        sortBy: 'fullname',
        sortDirection: 'asc',
      })
      .subscribe({
        next: (result) => {
          this.paged.set(result);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          this.loading.set(false);
          this.toastService.error(extractApiError(err, 'Failed to load employees.').message);
        },
      });
  }

  // #endregion
}
