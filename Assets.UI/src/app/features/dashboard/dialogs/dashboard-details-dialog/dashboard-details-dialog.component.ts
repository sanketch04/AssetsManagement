import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { AlertCircle, LucideAngularModule, MapPin, RefreshCw } from 'lucide-angular';
import { ASSET_SCOPE, AssetScope } from '../../../../core/models';
import { ConditionBadgeComponent } from '../../../../shared/components/condition-badge/condition-badge.component';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { LocalDatePipe } from '../../../../shared/pipes/local-date.pipe';
import { MoneyPipe } from '../../../../shared/pipes/money.pipe';
import { DashboardActions } from '../../state/dashboard.actions';
import {
  selectDashboardDetailsAssets,
  selectDashboardDetailsEmployees,
  selectDashboardDetailsError,
  selectDashboardDetailsLoading,
} from '../../state/dashboard.selectors';
import { DashboardDetailsKind } from './dashboard-details.model';

const TITLES: Record<DashboardDetailsKind, string> = {
  UNDER_REPAIR: 'Under repair assets',
  DAMAGED: 'Damaged assets',
  RETIRED: 'Retired assets',
  EMPLOYEES_HOLDING: 'Employees holding assets',
};

const EMPTY_PREFIXES: Record<DashboardDetailsKind, string> = {
  UNDER_REPAIR: 'No under repair assets',
  DAMAGED: 'No damaged assets',
  RETIRED: 'No retired assets',
  EMPLOYEES_HOLDING: 'No employees holding assets',
};

@Component({
  selector: 'app-dashboard-details-dialog',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    ModalComponent,
    SkeletonComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
    ConditionBadgeComponent,
    PaginationComponent,
    MoneyPipe,
    LocalDatePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard-details-dialog.component.html',
})
export class DashboardDetailsDialogComponent {
  // #region Fields

  protected readonly AlertCircle = AlertCircle;
  protected readonly RefreshCw = RefreshCw;
  protected readonly MapPin = MapPin;

  private readonly store = inject(Store);

  readonly isOpen = input(false);
  readonly kind = input<DashboardDetailsKind | null>(null);
  readonly scope = input<AssetScope>(ASSET_SCOPE.Company);
  readonly showCost = input(true);
  readonly categoryId = input<number | null>(null);
  readonly categoryLabel = input<string>('All Assets');
  readonly cardCount = input<number>(0);
  readonly totalEmployees = input<number>(0);

  readonly closed = output<void>();

  protected readonly page = signal(1);
  protected readonly pageSize = signal(20);

  protected readonly assetsPaged = this.store.selectSignal(selectDashboardDetailsAssets);
  protected readonly employeesList = this.store.selectSignal(selectDashboardDetailsEmployees);
  protected readonly loading = this.store.selectSignal(selectDashboardDetailsLoading);
  protected readonly errorMessage = this.store.selectSignal(selectDashboardDetailsError);

  protected readonly title = computed(() => {
    const activeKind = this.kind();
    return activeKind ? TITLES[activeKind] : '';
  });

  protected readonly scopeLabel = computed(() =>
    this.categoryId() !== null ? `Category: ${this.categoryLabel()}` : 'All categories',
  );

  protected readonly subtitle = computed(() => {
    const activeKind = this.kind();
    if (!activeKind) {
      return null;
    }

    const scope = this.scopeLabel();
    if (activeKind === 'EMPLOYEES_HOLDING') {
      const holding = this.employeesList()?.length ?? this.cardCount();
      return `${scope} · ${holding} of ${this.totalEmployees()} employees`;
    }

    const total = this.assetsPaged()?.totalCount ?? this.cardCount();
    return `${scope} · ${total} ${total === 1 ? 'asset' : 'assets'}`;
  });

  protected readonly emptyTitle = computed(() => {
    const activeKind = this.kind();
    if (!activeKind) {
      return '';
    }
    const prefix = EMPTY_PREFIXES[activeKind];
    return this.categoryId() !== null ? `${prefix} in ${this.categoryLabel()}` : prefix;
  });

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      const open = this.isOpen();
      const activeKind = this.kind();
      const activeScope = this.scope();
      const catId = this.categoryId();

      untracked(() => {
        if (open && activeKind) {
          this.page.set(1);
          this.store.dispatch(
            DashboardActions.loadDetails({
              kind: activeKind,
              scope: activeScope,
              categoryId: catId,
              page: 1,
              pageSize: this.pageSize(),
            }),
          );
        } else if (!open) {
          this.store.dispatch(DashboardActions.clearDetails());
        }
      });
    });
  }

  // #endregion

  // #region Public Methods

  protected retry(): void {
    const activeKind = this.kind();
    if (!activeKind) {
      return;
    }
    this.store.dispatch(
      DashboardActions.loadDetails({
        kind: activeKind,
        scope: this.scope(),
        categoryId: this.categoryId(),
        page: this.page(),
        pageSize: this.pageSize(),
      }),
    );
  }

  protected onPageChange(nextPage: number): void {
    const activeKind = this.kind();
    if (!activeKind) {
      return;
    }
    this.page.set(nextPage);
    this.store.dispatch(
      DashboardActions.loadDetails({
        kind: activeKind,
        scope: this.scope(),
        categoryId: this.categoryId(),
        page: nextPage,
        pageSize: this.pageSize(),
      }),
    );
  }

  protected onPageSizeChange(nextSize: number): void {
    const activeKind = this.kind();
    if (!activeKind) {
      return;
    }
    this.pageSize.set(nextSize);
    this.page.set(1);
    this.store.dispatch(
      DashboardActions.loadDetails({
        kind: activeKind,
        scope: this.scope(),
        categoryId: this.categoryId(),
        page: 1,
        pageSize: nextSize,
      }),
    );
  }

  // #endregion
}
