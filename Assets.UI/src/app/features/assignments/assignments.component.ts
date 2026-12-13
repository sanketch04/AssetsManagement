import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Search } from 'lucide-angular';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { AssignmentsApi } from '../../core/api/assignments.api';
import { EmployeesApi } from '../../core/api/employees.api';
import { AssetAssignmentDto, EmployeeLookupDto, PagedResult } from '../../core/models';
import { ToastService } from '../../core/services/toast.service';
import { ConditionBadgeComponent } from '../../shared/components/condition-badge/condition-badge.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import {
  SearchableSelectComponent,
  SelectOption,
} from '../../shared/components/searchable-select/searchable-select.component';
import { SkeletonComponent } from '../../shared/components/skeleton/skeleton.component';
import { LocalDateTimePipe } from '../../shared/pipes/local-date-time.pipe';
import { extractApiError } from '../../shared/utils/error.util';

@Component({
  selector: 'app-assignments',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    PageHeaderComponent,
    SkeletonComponent,
    EmptyStateComponent,
    PaginationComponent,
    ConditionBadgeComponent,
    SearchableSelectComponent,
    LocalDateTimePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './assignments.component.html',
})
export class AssignmentsComponent implements OnInit, OnDestroy {
  // #region Fields

  protected readonly Search = Search;

  private readonly assignmentsApi = inject(AssignmentsApi);
  private readonly employeesApi = inject(EmployeesApi);
  private readonly toastService = inject(ToastService);

  private readonly search$ = new Subject<string>();
  private searchSub?: Subscription;

  protected readonly paged = signal<PagedResult<AssetAssignmentDto> | null>(null);
  private readonly employees = signal<EmployeeLookupDto[]>([]);
  protected readonly loading = signal(true);

  protected readonly searchText = signal('');
  protected readonly statusFilter = signal<'all' | 'active' | 'returned'>('all');
  protected readonly employeeIdFilter = signal<number | null>(null);
  protected readonly fromDate = signal('');
  protected readonly toDate = signal('');
  protected readonly page = signal(1);
  protected readonly pageSize = signal(20);

  protected readonly employeeOptions = computed<SelectOption<number>[]>(() =>
    this.employees().map((e) => ({
      value: e.id,
      label: `${e.employeeCode} · ${e.fullName}`,
      secondary: e.department,
      searchText: `${e.employeeCode} ${e.fullName} ${e.department}`,
    })),
  );

  protected readonly hasActiveFilters = computed(() =>
    Boolean(
      this.searchText().trim() ||
        this.statusFilter() !== 'all' ||
        this.employeeIdFilter() !== null ||
        this.fromDate() ||
        this.toDate(),
    ),
  );

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.searchSub = this.search$
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((term) => {
        this.searchText.set(term);
        this.page.set(1);
        this.loadAssignments();
      });

    this.employeesApi.getDropdown().subscribe({
      next: (list) => this.employees.set(list),
    });

    this.loadAssignments();
  }

  ngOnDestroy(): void {
    this.searchSub?.unsubscribe();
  }

  protected onSearchInput(event: Event): void {
    this.search$.next((event.target as HTMLInputElement).value);
  }

  protected onStatusFilterChange(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as 'all' | 'active' | 'returned');
    this.page.set(1);
    this.loadAssignments();
  }

  protected onEmployeeChange(employeeId: number | null): void {
    this.employeeIdFilter.set(employeeId);
    this.page.set(1);
    this.loadAssignments();
  }

  protected onFromDateChange(event: Event): void {
    this.fromDate.set((event.target as HTMLInputElement).value);
    this.page.set(1);
    this.loadAssignments();
  }

  protected onToDateChange(event: Event): void {
    this.toDate.set((event.target as HTMLInputElement).value);
    this.page.set(1);
    this.loadAssignments();
  }

  protected clearFilters(): void {
    this.searchText.set('');
    this.statusFilter.set('all');
    this.employeeIdFilter.set(null);
    this.fromDate.set('');
    this.toDate.set('');
    this.page.set(1);
    this.loadAssignments();
  }

  protected onPageChange(nextPage: number): void {
    this.page.set(nextPage);
    this.loadAssignments();
  }

  protected onPageSizeChange(nextSize: number): void {
    this.pageSize.set(nextSize);
    this.page.set(1);
    this.loadAssignments();
  }

  // #endregion

  // #region Private Methods

  private loadAssignments(): void {
    this.loading.set(true);
    const status = this.statusFilter();
    const isActive = status === 'all' ? undefined : status === 'active';

    const fromIso = this.fromDate()
      ? new Date(`${this.fromDate()}T00:00:00`).toISOString()
      : undefined;
    const toIso = this.toDate()
      ? new Date(`${this.toDate()}T23:59:59.999`).toISOString()
      : undefined;

    this.assignmentsApi
      .getPaged({
        page: this.page(),
        pageSize: this.pageSize(),
        search: this.searchText().trim() || undefined,
        isActive,
        employeeId: this.employeeIdFilter() ?? undefined,
        fromDate: fromIso,
        toDate: toIso,
        sortBy: 'assignedon',
        sortDirection: 'desc',
      })
      .subscribe({
        next: (result) => {
          this.paged.set(result);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          this.loading.set(false);
          this.toastService.error(extractApiError(err, 'Failed to load assignments.').message);
        },
      });
  }

  // #endregion
}
