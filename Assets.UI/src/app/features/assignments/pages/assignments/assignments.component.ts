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
import { LucideAngularModule, Search } from 'lucide-angular';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { AssetScope } from '../../../../core/models';
import { selectAssetScope, selectIsClientScope } from '../../../../core/state/scope/scope.selectors';
import { ConditionBadgeComponent } from '../../../../shared/components/condition-badge/condition-badge.component';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';
import {
  SearchableSelectComponent,
  SelectOption,
} from '../../../../shared/components/searchable-select/searchable-select.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { LocalDateTimePipe } from '../../../../shared/pipes/local-date-time.pipe';
import { AssignmentsActions } from '../../state/assignments.actions';
import {
  selectAssignmentEmployees,
  selectAssignmentsLoading,
  selectAssignmentsPaged,
} from '../../state/assignments.selectors';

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

  private readonly store = inject(Store);

  private readonly search$ = new Subject<string>();
  private searchSub?: Subscription;

  protected readonly paged = this.store.selectSignal(selectAssignmentsPaged);
  private readonly employees = this.store.selectSignal(selectAssignmentEmployees);
  protected readonly loading = this.store.selectSignal(selectAssignmentsLoading);
  protected readonly scope = this.store.selectSignal(selectAssetScope);
  protected readonly isClientScope = this.store.selectSignal(selectIsClientScope);

  private initializedScope?: AssetScope;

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

  // #region Constructor

  constructor() {
    effect(() => {
      const currentScope = this.scope();
      untracked(() => {
        if (this.initializedScope === undefined) {
          this.initializedScope = currentScope;
          return;
        }
        if (this.initializedScope !== currentScope) {
          this.initializedScope = currentScope;
          this.page.set(1);
          this.loadAssignments();
        }
      });
    });
  }

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.initializedScope = this.scope();
    this.searchSub = this.search$
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((term) => {
        this.searchText.set(term);
        this.page.set(1);
        this.loadAssignments();
      });

    this.store.dispatch(AssignmentsActions.loadEmployeeDropdown({ notifyOnError: false }));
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
    const status = this.statusFilter();
    const isActive = status === 'all' ? undefined : status === 'active';

    const fromIso = this.fromDate()
      ? new Date(`${this.fromDate()}T00:00:00`).toISOString()
      : undefined;
    const toIso = this.toDate()
      ? new Date(`${this.toDate()}T23:59:59.999`).toISOString()
      : undefined;

    this.store.dispatch(
      AssignmentsActions.loadAssignments({
        query: {
          scope: this.scope(),
          page: this.page(),
          pageSize: this.pageSize(),
          search: this.searchText().trim() || undefined,
          isActive,
          employeeId: this.employeeIdFilter() ?? undefined,
          fromDate: fromIso,
          toDate: toIso,
          sortBy: 'assignedon',
          sortDirection: 'desc',
        },
      }),
    );
  }

  // #endregion
}
