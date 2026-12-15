import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { ChartData } from 'chart.js';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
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
import { DashboardActions } from '../../state/dashboard.actions';
import {
  selectDashboardError,
  selectDashboardLoading,
  selectDashboardSummary,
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
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideCharts(withDefaultRegisterables())],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  // #region Fields

  protected readonly RefreshCw = RefreshCw;
  protected readonly Plus = Plus;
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

  protected readonly summary = this.store.selectSignal(selectDashboardSummary);
  protected readonly loading = this.store.selectSignal(selectDashboardLoading);
  protected readonly errorMessage = this.store.selectSignal(selectDashboardError);
  protected readonly addModalOpen = signal(false);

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
    this.loadSummary();
  }

  loadSummary(): void {
    this.store.dispatch(DashboardActions.loadSummary());
  }

  protected openAddModal(): void {
    this.addModalOpen.set(true);
  }

  protected onAssetCreated(): void {
    this.addModalOpen.set(false);
    this.loadSummary();
  }

  // #endregion
}
