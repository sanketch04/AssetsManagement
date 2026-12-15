import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { Ban, Eye, LucideAngularModule, Pencil, Plus, Search } from 'lucide-angular';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { EmployeeDto } from '../../../../core/models';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { EmployeeFormModalComponent } from '../../dialogs/employee-form-modal/employee-form-modal.component';
import { EmployeesActions } from '../../state/employees.actions';
import {
  selectEmployeeDeactivateStatus,
  selectEmployeesLoading,
  selectEmployeesPaged,
} from '../../state/employees.selectors';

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

  private readonly store = inject(Store);

  private readonly search$ = new Subject<string>();
  private readonly department$ = new Subject<string>();
  private subs = new Subscription();

  protected readonly paged = this.store.selectSignal(selectEmployeesPaged);
  protected readonly loading = this.store.selectSignal(selectEmployeesLoading);
  private readonly deactivateStatus = this.store.selectSignal(selectEmployeeDeactivateStatus);

  protected readonly page = signal(1);
  protected readonly pageSize = signal(20);
  protected readonly searchText = signal('');
  protected readonly departmentFilter = signal('');
  protected readonly activeFilter = signal<'all' | 'true' | 'false'>('all');

  protected readonly modalOpen = signal(false);
  protected readonly editingEmployee = signal<EmployeeDto | null>(null);
  protected readonly deactivateTarget = signal<EmployeeDto | null>(null);
  protected readonly deactivating = computed(() => this.deactivateStatus() === 'pending');

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      const status = this.deactivateStatus();
      if (
        (status === 'succeeded' || status === 'failed') &&
        untracked(() => this.deactivateTarget() !== null)
      ) {
        untracked(() => {
          this.deactivateTarget.set(null);
          this.store.dispatch(EmployeesActions.resetDeactivateStatus());
          if (status === 'succeeded') {
            this.loadEmployees();
          }
        });
      }
    });
  }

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
    this.store.dispatch(EmployeesActions.resetDeactivateStatus());
    this.deactivateTarget.set(employee);
  }

  protected onConfirmDeactivate(): void {
    const target = this.deactivateTarget();
    if (!target) {
      return;
    }
    this.store.dispatch(EmployeesActions.deactivateEmployee({ id: target.id }));
  }

  // #endregion

  // #region Private Methods

  private loadEmployees(): void {
    const activeVal = this.activeFilter();
    const isActive = activeVal === 'all' ? undefined : activeVal === 'true';

    this.store.dispatch(
      EmployeesActions.loadEmployees({
        query: {
          page: this.page(),
          pageSize: this.pageSize(),
          search: this.searchText().trim() || undefined,
          department: this.departmentFilter().trim() || undefined,
          isActive,
          sortBy: 'fullname',
          sortDirection: 'asc',
        },
      }),
    );
  }

  // #endregion
}
