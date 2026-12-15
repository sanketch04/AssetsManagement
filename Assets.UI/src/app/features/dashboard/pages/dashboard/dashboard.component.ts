import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { ChartData } from 'chart.js';
import {
  AlertTriangle,
  Archive,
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
import { BaseChartDirective, provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { LocalDateTimePipe } from '../../../../shared/pipes/local-date-time.pipe';
import { MoneyPipe } from '../../../../shared/pipes/money.pipe';
import { AssetFormModalComponent } from '../../../assets/dialogs/asset-form-modal/asset-form-modal.component';
import { DashboardCategoryTableComponent } from '../../components/dashboard-category-table/dashboard-category-table.component';
import { DashboardOperationalListsComponent } from '../../components/dashboard-operational-lists/dashboard-operational-lists.component';
import { DashboardDetailsKind } from '../../dialogs/dashboard-details-dialog/dashboard-details.model';
import { DashboardDetailsDialogComponent } from '../../dialogs/dashboard-details-dialog/dashboard-details-dialog.component';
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
    DashboardOperationalListsComponent,
    AssetFormModalComponent,
    DashboardDetailsDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideCharts(withDefaultRegisterables())],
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

  protected readonly doughnutOptions = DOUGHNUT_OPTIONS;
  protected readonly barOptions = BAR_OPTIONS;

  private readonly store = inject(Store);
  private readonly categoryMenuContainer =
    viewChild<ElementRef<HTMLElement>>('categoryMenuContainer');

  protected readonly categories = this.store.selectSignal(selectDashboardCategories);
  protected readonly selectedCategoryId = this.store.selectSignal(selectSelectedCategoryId);
  protected readonly summary = this.store.selectSignal(selectDashboardSummary);
  protected readonly loading = this.store.selectSignal(selectDashboardLoading);
  protected readonly errorMessage = this.store.selectSignal(selectDashboardError);
  protected readonly categoryMenuOpen = signal(false);
  protected readonly addModalOpen = signal(false);
  protected readonly detailsModalOpen = signal(false);
  protected readonly detailsKind = signal<DashboardDetailsKind | null>(null);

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

  // #region Public Methods

  ngOnInit(): void {
    this.store.dispatch(DashboardActions.initializeDashboard());
  }

  loadSummary(): void {
    this.store.dispatch(DashboardActions.loadSummary({ categoryId: this.selectedCategoryId() }));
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
    this.store.dispatch(DashboardActions.selectCategory({ categoryId }));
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

  protected assetQueryParams(extra?: Record<string, string | number>): Record<string, string | number> {
    const categoryId = this.selectedCategoryId();
    return {
      ...(categoryId !== null ? { categoryId } : {}),
      ...(extra ?? {}),
    };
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

  protected onAssetCreated(): void {
    this.addModalOpen.set(false);
    this.loadSummary();
  }

  // #endregion
}
