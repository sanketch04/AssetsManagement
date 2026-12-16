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
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  ArrowRight,
  CheckCircle2,
  IndianRupee,
  LucideAngularModule,
  LucideIconData,
  MapPin,
  Package,
  RefreshCw,
  UserCheck,
  Wrench,
  X,
} from 'lucide-angular';
import { environment } from '../../../../../environments/environment';
import { ASSET_SCOPE, AssetScope, DashboardSummaryDto } from '../../../../core/models';
import { ConditionBadgeComponent } from '../../../../shared/components/condition-badge/condition-badge.component';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { LocalDatePipe } from '../../../../shared/pipes/local-date.pipe';
import { MoneyPipe } from '../../../../shared/pipes/money.pipe';
import { DashboardActions } from '../../state/dashboard.actions';
import {
  selectDashboardMetricAssets,
  selectDashboardMetricError,
  selectDashboardMetricLoading,
} from '../../state/dashboard.selectors';
import {
  DASHBOARD_METRIC_ACCENT_THEMES,
  DASHBOARD_METRIC_META,
} from './dashboard-metric.config';
import { DashboardMetricKind } from './dashboard-metric.model';
import {
  buildCategorySummaryRows,
  buildClientSummaryRows,
  getInitials,
  getMetricCardValue,
} from './dashboard-metric.util';

type SummaryTab = 'category' | 'client';

const METRIC_ICONS: Record<DashboardMetricKind, LucideIconData> = {
  TOTAL_ASSETS: Package,
  IN_USE: UserCheck,
  AVAILABLE: CheckCircle2,
  TOTAL_COST: IndianRupee,
  ASSIGNED_COST: UserCheck,
  AVAILABLE_COST: CheckCircle2,
  UNDER_REPAIR_COST: Wrench,
  RETIRED_COST: Archive,
  DAMAGED_COST: AlertTriangle,
};

@Component({
  selector: 'app-dashboard-metric-dialog',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    ModalComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
    ConditionBadgeComponent,
    MoneyPipe,
    LocalDatePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard-metric-dialog.component.html',
})
export class DashboardMetricDialogComponent {
  // #region Fields

  private static nextTitleId = 1;

  protected readonly X = X;
  protected readonly Package = Package;
  protected readonly ArrowRight = ArrowRight;
  protected readonly AlertCircle = AlertCircle;
  protected readonly RefreshCw = RefreshCw;
  protected readonly MapPin = MapPin;
  protected readonly placeholderIndices = [0, 1, 2, 3, 4];

  private readonly store = inject(Store);

  readonly isOpen = input(false);
  readonly kind = input<DashboardMetricKind | null>(null);
  readonly scope = input<AssetScope>(ASSET_SCOPE.Company);
  readonly summary = input<DashboardSummaryDto | null>(null);
  readonly categoryId = input<number | null>(null);
  readonly categoryLabel = input<string>('All Assets');

  readonly closed = output<void>();

  protected readonly titleElementId = `dashboard-metric-title-${DashboardMetricDialogComponent.nextTitleId++}`;
  protected readonly summaryTab = signal<SummaryTab>('category');

  protected readonly assetsPaged = this.store.selectSignal(selectDashboardMetricAssets);
  protected readonly loading = this.store.selectSignal(selectDashboardMetricLoading);
  protected readonly errorMessage = this.store.selectSignal(selectDashboardMetricError);

  protected readonly isClientScope = computed(() => this.scope() === ASSET_SCOPE.Client);
  protected readonly isSummaryMode = computed(() => this.categoryId() === null);

  protected readonly meta = computed(() => {
    const activeKind = this.kind();
    return activeKind ? DASHBOARD_METRIC_META[activeKind] : null;
  });

  protected readonly theme = computed(() => {
    const activeMeta = this.meta();
    return DASHBOARD_METRIC_ACCENT_THEMES[activeMeta?.accent ?? 'indigo'];
  });

  protected readonly metricIcon = computed(() => {
    const activeKind = this.kind();
    return activeKind ? METRIC_ICONS[activeKind] : Package;
  });

  protected readonly title = computed(() => {
    const activeMeta = this.meta();
    if (!activeMeta) {
      return '';
    }
    return this.isClientScope() && activeMeta.clientTitle
      ? activeMeta.clientTitle
      : activeMeta.title;
  });

  protected readonly subtitle = computed(() =>
    this.isSummaryMode() ? 'Across all categories' : this.categoryLabel(),
  );

  protected readonly isCost = computed(
    () => Boolean(this.meta()?.isCost) && !this.isClientScope(),
  );

  protected readonly cardValue = computed(() =>
    getMetricCardValue(this.summary(), this.kind()),
  );

  protected readonly categoryRows = computed(() => {
    const activeKind = this.kind();
    const data = this.summary();
    if (!activeKind || !data) {
      return [];
    }
    return buildCategorySummaryRows(data.categoryBreakdown, activeKind, this.cardValue());
  });

  protected readonly clientRows = computed(() => {
    const activeKind = this.kind();
    const data = this.summary();
    if (!activeKind || !data || !this.isClientScope()) {
      return [];
    }
    return buildClientSummaryRows(data.assetsByClient, activeKind, this.cardValue());
  });

  protected readonly activeSummaryRows = computed(() =>
    this.isClientScope() && this.summaryTab() === 'client'
      ? this.clientRows()
      : this.categoryRows(),
  );

  protected readonly assetsRouteQueryParams = computed(() => {
    const activeMeta = this.meta();
    const catId = this.categoryId();
    return {
      ...(catId !== null ? { categoryId: catId } : {}),
      ...(activeMeta?.routeIsAssigned ? { isAssigned: activeMeta.routeIsAssigned } : {}),
      ...(activeMeta?.routeStatus ? { status: activeMeta.routeStatus } : {}),
      ...(activeMeta?.routeCondition ? { condition: activeMeta.routeCondition } : {}),
    };
  });

  protected readonly emptyTitle = computed(() => `No ${this.categoryLabel()} assets in this view`);

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      const open = this.isOpen();
      const activeKind = this.kind();
      const activeScope = this.scope();
      const catId = this.categoryId();

      untracked(() => {
        if (!open) {
          this.summaryTab.set('category');
          this.store.dispatch(DashboardActions.clearMetricAssets());
          return;
        }

        this.summaryTab.set('category');
        if (activeKind && catId !== null) {
          this.store.dispatch(
            DashboardActions.loadMetricAssets({
              kind: activeKind,
              scope: activeScope,
              categoryId: catId,
            }),
          );
        } else {
          this.store.dispatch(DashboardActions.clearMetricAssets());
        }
      });
    });
  }

  // #endregion

  // #region Public Methods

  protected setSummaryTab(tab: SummaryTab): void {
    this.summaryTab.set(tab);
  }

  protected retry(): void {
    const activeKind = this.kind();
    const catId = this.categoryId();
    if (!activeKind || catId === null) {
      return;
    }
    this.store.dispatch(
      DashboardActions.loadMetricAssets({
        kind: activeKind,
        scope: this.scope(),
        categoryId: catId,
      }),
    );
  }

  protected imageUrl(path: string | null): string | null {
    return path ? `${environment.apiBaseUrl}${path}` : null;
  }

  protected initials(name: string | null | undefined): string {
    return getInitials(name);
  }

  // #endregion
}
