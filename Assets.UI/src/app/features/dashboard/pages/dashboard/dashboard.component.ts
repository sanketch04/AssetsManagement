import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import {ArcElement,BarController,BarElement,CategoryScale,ChartData,DoughnutController,Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { BaseChartDirective, provideCharts } from 'ng2-charts';
import {
  AlertTriangle,
  Archive,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Filter,
  IndianRupee,
  LucideAngularModule,
  Package,
  Plus,
  RefreshCw,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-angular';
import { AssetScope } from '../../../../core/models';
import { selectAssetScope, selectIsClientScope } from '../../../../core/state/scope/scope.selectors';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { LocalDateTimePipe } from '../../../../shared/pipes/local-date-time.pipe';
import { MoneyPipe } from '../../../../shared/pipes/money.pipe';
import { AssetFormModalComponent } from '../../../assets/dialogs/asset-form-modal/asset-form-modal.component';
import { DashboardCategoryTableComponent } from '../../components/dashboard-category-table/dashboard-category-table.component';
import { DashboardClientTableComponent } from '../../components/dashboard-client-table/dashboard-client-table.component';
import { DashboardOperationalListsComponent } from '../../components/dashboard-operational-lists/dashboard-operational-lists.component';
import { DashboardDetailsKind } from '../../dialogs/dashboard-details-dialog/dashboard-details.model';
import { DashboardDetailsDialogComponent } from '../../dialogs/dashboard-details-dialog/dashboard-details-dialog.component';
import { DashboardMetricKind } from '../../dialogs/dashboard-metric-dialog/dashboard-metric.model';
import { DashboardMetricDialogComponent } from '../../dialogs/dashboard-metric-dialog/dashboard-metric-dialog.component';
import { DashboardActions } from '../../state/dashboard.actions';
import {
  selectDashboardCategories,
  selectDashboardError,
  selectDashboardLoading,
  selectDashboardSummary,
  selectSelectedCategoryId,
} from '../../state/dashboard.selectors';
import {
  BAR_OPTIONS,
  DOUGHNUT_OPTIONS,
  STATUS_COLORS,
  STATUS_LABELS,
} from './dashboard.config';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    BaseChartDirective,
    LucideAngularModule,
    PageHeaderComponent,
    SkeletonComponent,
    MoneyPipe,
    LocalDateTimePipe,
    DashboardCategoryTableComponent,
    DashboardClientTableComponent,
    DashboardOperationalListsComponent,
    AssetFormModalComponent,
    DashboardDetailsDialogComponent,
    DashboardMetricDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideCharts({
      registerables: [
        DoughnutController,
        ArcElement,
        BarController,
        BarElement,
        CategoryScale,
        LinearScale,
        Tooltip,
        Legend,
      ],
    }),
  ],
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'closeCategoryMenu()',
  },
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  // #region Fields

  protected readonly RefreshCw = RefreshCw;
  protected readonly Plus = Plus;
  protected readonly Filter = Filter;
  protected readonly ChevronDown = ChevronDown;
  protected readonly Check = Check;
  protected readonly Package = Package;
  protected readonly UserCheck = UserCheck;
  protected readonly CheckCircle2 = CheckCircle2;
  protected readonly Wrench = Wrench;
  protected readonly AlertTriangle = AlertTriangle;
  protected readonly Archive = Archive;
  protected readonly Users = Users;
  protected readonly IndianRupee = IndianRupee;
  protected readonly Building2 = Building2;

  protected readonly doughnutOptions = DOUGHNUT_OPTIONS;
  protected readonly barOptions = BAR_OPTIONS;

  private readonly store = inject(Store);
  private readonly categoryMenuContainer =
    viewChild<ElementRef<HTMLElement>>('categoryMenuContainer');
  private initializedScope?: AssetScope;

  protected readonly scope = this.store.selectSignal(selectAssetScope);
  protected readonly isClientScope = this.store.selectSignal(selectIsClientScope);
  protected readonly categories = this.store.selectSignal(selectDashboardCategories);
  protected readonly selectedCategoryId = this.store.selectSignal(selectSelectedCategoryId);
  protected readonly summary = this.store.selectSignal(selectDashboardSummary);
  protected readonly loading = this.store.selectSignal(selectDashboardLoading);
  protected readonly errorMessage = this.store.selectSignal(selectDashboardError);
  protected readonly categoryMenuOpen = signal(false);
  protected readonly addModalOpen = signal(false);
  protected readonly detailsModalOpen = signal(false);
  protected readonly detailsKind = signal<DashboardDetailsKind | null>(null);
  protected readonly metricModalOpen = signal(false);
  protected readonly metricKind = signal<DashboardMetricKind | null>(null);

  protected readonly detailsCardCount = computed(() => {
    const totals = this.summary()?.totals;
    if (!totals) {
      return 0;
    }
    switch (this.detailsKind()) {
      case 'UNDER_REPAIR':
        return totals.underRepairAssets;
      case 'DAMAGED':
        return totals.damagedAssets;
      case 'RETIRED':
        return totals.retiredAssets;
      case 'EMPLOYEES_HOLDING':
        return totals.employeesHoldingAssets;
      default:
        return 0;
    }
  });

  protected readonly selectedCategoryLabel = computed(() => {
    const id = this.selectedCategoryId();
    if (id === null) {
      return 'All Assets';
    }
    return this.categories().find((c) => c.id === id)?.name ?? 'Laptop';
  });

  protected readonly countCardsGridClass = computed(() =>
    this.isClientScope()
      ? 'grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8 2xl:gap-4'
      : 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7',
  );

  protected readonly countCardLayoutClass = computed(() =>
    this.isClientScope()
      ? 'flex h-full min-w-0 flex-col justify-between gap-2 p-3 2xl:p-4'
      : 'flex h-full flex-col justify-between gap-3 p-4',
  );

  protected readonly countCardLabelClass = computed(() =>
    this.isClientScope()
      ? 'min-w-0 text-xs font-medium leading-snug line-clamp-2'
      : 'min-w-0 leading-snug',
  );

  protected readonly countCardIconClass = computed(() =>
    this.isClientScope() ? 'h-4 w-4 shrink-0 xl:hidden 2xl:block' : 'h-4 w-4 shrink-0',
  );

  protected readonly countCardValueClass = computed(() =>
    this.isClientScope()
      ? 'text-xl leading-none font-semibold tabular-nums whitespace-nowrap 2xl:text-2xl'
      : 'text-2xl font-semibold leading-none tabular-nums whitespace-nowrap',
  );

  protected readonly statusChartData = computed<ChartData<'doughnut'>>(() => {
    const slices = this.summary()?.assetsByStatus ?? [];
    return {
      labels: slices.map((s) => STATUS_LABELS[s.label] ?? s.label),
      datasets: [
        {
          data: slices.map((s) => s.count),
          backgroundColor: slices.map((s) => STATUS_COLORS[s.label] ?? '#6366f1'),
          borderWidth: 2,
          borderColor: '#ffffff',
        },
      ],
    };
  });

  protected readonly categoryChartData = computed<ChartData<'bar'>>(() => {
    const slices = this.summary()?.assetsByCategory ?? [];
    return {
      labels: slices.map((s) => s.label),
      datasets: [
        {
          label: 'Assets',
          data: slices.map((s) => s.count),
          backgroundColor: '#4f46e5',
          borderRadius: 6,
          maxBarThickness: 36,
        },
      ],
    };
  });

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
          this.detailsModalOpen.set(false);
          this.metricModalOpen.set(false);
          this.store.dispatch(
            DashboardActions.loadSummary({
              categoryId: this.selectedCategoryId(),
              scope: currentScope,
            }),
          );
        }
      });
    });
  }

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.initializedScope = this.scope();
    this.store.dispatch(DashboardActions.initializeDashboard({ scope: this.scope() }));
  }

  loadSummary(forceRefresh = false): void {
    this.store.dispatch(
      DashboardActions.loadSummary({
        categoryId: this.selectedCategoryId(),
        scope: this.scope(),
        forceRefresh,
      }),
    );
  }

  protected toggleCategoryMenu(): void {
    this.categoryMenuOpen.update((open) => !open);
  }

  protected closeCategoryMenu(): void {
    this.categoryMenuOpen.set(false);
  }

  protected selectCategory(categoryId: number | null): void {
    this.categoryMenuOpen.set(false);
    if (this.selectedCategoryId() === categoryId) {
      return;
    }
    this.store.dispatch(DashboardActions.selectCategory({ categoryId, scope: this.scope() }));
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (!this.categoryMenuOpen()) {
      return;
    }
    const container = this.categoryMenuContainer()?.nativeElement;
    if (container && !container.contains(event.target as Node)) {
      this.categoryMenuOpen.set(false);
    }
  }

  protected openAddModal(): void {
    this.addModalOpen.set(true);
  }

  protected openDetailsModal(kind: DashboardDetailsKind): void {
    this.detailsKind.set(kind);
    this.detailsModalOpen.set(true);
  }

  protected closeDetailsModal(): void {
    this.detailsModalOpen.set(false);
  }

  protected openMetricModal(kind: DashboardMetricKind): void {
    this.metricKind.set(kind);
    this.metricModalOpen.set(true);
  }

  protected closeMetricModal(): void {
    this.metricModalOpen.set(false);
  }

  protected onAssetCreated(): void {
    this.addModalOpen.set(false);
    this.loadSummary(true);
  }

  // #endregion
}
