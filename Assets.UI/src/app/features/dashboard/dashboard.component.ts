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
import { ChartConfiguration, ChartData } from 'chart.js';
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
  ShieldAlert,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-angular';
import { BaseChartDirective, provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { CategoriesApi } from '../../core/api/categories.api';
import { DashboardApi } from '../../core/api/dashboard.api';
import { CategoryDto, DashboardSummaryDto } from '../../core/models';
import { ConditionBadgeComponent } from '../../shared/components/condition-badge/condition-badge.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../shared/components/skeleton/skeleton.component';
import { LocalDateTimePipe } from '../../shared/pipes/local-date-time.pipe';
import { LocalDatePipe } from '../../shared/pipes/local-date.pipe';
import { MoneyPipe } from '../../shared/pipes/money.pipe';
import { extractApiError } from '../../shared/utils/error.util';

const STATUS_COLORS: Record<string, string> = {
  Available: '#10b981',
  Assigned: '#3b82f6',
  UnderRepair: '#f59e0b',
  Retired: '#94a3b8',
};

const STATUS_LABELS: Record<string, string> = {
  Available: 'Available',
  Assigned: 'Assigned',
  UnderRepair: 'Under Repair',
  Retired: 'Retired',
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    BaseChartDirective,
    LucideAngularModule,
    PageHeaderComponent,
    SkeletonComponent,
    ConditionBadgeComponent,
    MoneyPipe,
    LocalDatePipe,
    LocalDateTimePipe,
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
  protected readonly ShieldAlert = ShieldAlert;
  protected readonly Building2 = Building2;

  private readonly dashboardApi = inject(DashboardApi);
  private readonly categoriesApi = inject(CategoriesApi);

  private readonly categoryMenuContainer = viewChild<ElementRef<HTMLElement>>('categoryMenuContainer');

  protected readonly categories = signal<CategoryDto[]>([]);
  protected readonly selectedCategoryId = signal<number | null>(null);
  protected readonly categoryMenuOpen = signal(false);
  protected readonly summary = signal<DashboardSummaryDto | null>(null);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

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

  protected readonly doughnutOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '64%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          padding: 16,
          font: { size: 12 },
        },
      },
    },
  };

  protected readonly barOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { precision: 0 },
        grid: { color: '#f1f5f9' },
      },
      x: {
        grid: { display: false },
      },
    },
  };

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.loadCategoriesAndSummary();
  }

  loadSummary(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.dashboardApi.getSummary(this.selectedCategoryId()).subscribe({
      next: (data) => {
        this.summary.set(data);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(extractApiError(err, 'Failed to load dashboard summary.').message);
      },
    });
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
    this.selectedCategoryId.set(categoryId);
    this.loadSummary();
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

  protected departmentBarPercent(count: number): number {
    const depts = this.summary()?.topDepartments ?? [];
    const max = Math.max(...depts.map((d) => d.assetsInUseCount), 1);
    return Math.round((count / max) * 100);
  }

  // #endregion

  // #region Private Methods

  private loadCategoriesAndSummary(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.categoriesApi
      .getPaged({ page: 1, pageSize: 100, isActive: true, sortBy: 'name', sortDirection: 'asc' })
      .subscribe({
        next: (res) => {
          this.categories.set(res.items);
          const laptop =
            res.items.find(
              (c) => c.code.toUpperCase() === 'LAP' || c.name.trim().toLowerCase() === 'laptop',
            ) ?? res.items.find((c) => c.name.toLowerCase().includes('laptop'));
          this.selectedCategoryId.set(laptop ? laptop.id : null);
          this.loadSummary();
        },
        error: () => {
          this.selectedCategoryId.set(null);
          this.loadSummary();
        },
      });
  }

  // #endregion
}
