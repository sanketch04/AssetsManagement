import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  Archive,
  ArrowLeftRight,
  CheckCircle2,
  LucideAngularModule,
  Package,
  Pencil,
  Trash2,
  UserPlus,
  Wrench,
} from 'lucide-angular';
import { environment } from '../../../../environments/environment';
import { AssetsApi } from '../../../core/api/assets.api';
import { CategoriesApi } from '../../../core/api/categories.api';
import {
  AssetAssignmentDto,
  AssetDetailDto,
  AssetHistoryDto,
  CategoryFieldDefinitionDto,
  PagedResult,
} from '../../../core/models';
import { ToastService } from '../../../core/services/toast.service';
import { ConditionBadgeComponent } from '../../../shared/components/condition-badge/condition-badge.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { TimelineComponent } from '../../../shared/components/timeline/timeline.component';
import { LocalDateTimePipe } from '../../../shared/pipes/local-date-time.pipe';
import { LocalDatePipe } from '../../../shared/pipes/local-date.pipe';
import { MoneyPipe } from '../../../shared/pipes/money.pipe';
import { parseUtc } from '../../../shared/utils/date.util';
import { extractApiError } from '../../../shared/utils/error.util';
import { AssignAssetModalComponent } from '../dialogs/assign-asset-modal.component';
import { CollectAssetModalComponent } from '../dialogs/collect-asset-modal.component';
import { MarkRepairedModalComponent } from '../dialogs/mark-repaired-modal.component';
import { RetireAssetModalComponent } from '../dialogs/retire-asset-modal.component';
import { SendToRepairModalComponent } from '../dialogs/send-to-repair-modal.component';

interface SpecEntry {
  key: string;
  label: string;
  value: string;
}

@Component({
  selector: 'app-asset-detail',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    PageHeaderComponent,
    SkeletonComponent,
    StatusBadgeComponent,
    ConditionBadgeComponent,
    TimelineComponent,
    PaginationComponent,
    ConfirmDialogComponent,
    MoneyPipe,
    LocalDatePipe,
    LocalDateTimePipe,
    AssignAssetModalComponent,
    CollectAssetModalComponent,
    SendToRepairModalComponent,
    MarkRepairedModalComponent,
    RetireAssetModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './asset-detail.component.html',
})
export class AssetDetailComponent implements OnInit {
  // #region Fields

  protected readonly UserPlus = UserPlus;
  protected readonly Wrench = Wrench;
  protected readonly ArrowLeftRight = ArrowLeftRight;
  protected readonly CheckCircle2 = CheckCircle2;
  protected readonly Pencil = Pencil;
  protected readonly Archive = Archive;
  protected readonly Trash2 = Trash2;
  protected readonly Package = Package;

  private readonly assetsApi = inject(AssetsApi);
  private readonly categoriesApi = inject(CategoriesApi);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  readonly id = input.required<string>();

  protected readonly asset = signal<AssetDetailDto | null>(null);
  protected readonly templateFields = signal<CategoryFieldDefinitionDto[]>([]);
  protected readonly history = signal<AssetHistoryDto[]>([]);
  protected readonly assignments = signal<PagedResult<AssetAssignmentDto> | null>(null);

  protected readonly loading = signal(true);
  protected readonly historyLoading = signal(false);
  protected readonly assignmentsLoading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly activeTab = signal<'timeline' | 'assignments'>('timeline');
  protected readonly assignmentsPage = signal(1);
  protected readonly assignmentsPageSize = signal(10);

  protected readonly assignModalOpen = signal(false);
  protected readonly collectModalOpen = signal(false);
  protected readonly repairModalOpen = signal(false);
  protected readonly markRepairedModalOpen = signal(false);
  protected readonly retireModalOpen = signal(false);
  protected readonly deleteConfirmOpen = signal(false);
  protected readonly deleting = signal(false);

  protected readonly specEntries = computed<SpecEntry[]>(() => {
    const specs = this.asset()?.specs ?? {};
    const fields = this.templateFields();
    const labelMap = new Map<string, string>(
      fields.map((f) => [f.key.toLowerCase(), f.label]),
    );

    return Object.entries(specs).map(([key, rawVal]) => ({
      key,
      label: labelMap.get(key.toLowerCase()) ?? key,
      value:
        typeof rawVal === 'boolean'
          ? rawVal
            ? 'Yes'
            : 'No'
          : rawVal === null || rawVal === undefined || rawVal === ''
            ? '—'
            : String(rawVal),
    }));
  });

  protected readonly warrantyStatus = computed<{ label: string; classes: string } | null>(() => {
    const raw = this.asset()?.warrantyExpiryDate;
    if (!raw) {
      return null;
    }
    const expiry = parseUtc(raw);
    if (!expiry) {
      return null;
    }

    const today = new Date();
    const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const expiryMidnight = new Date(expiry.getFullYear(), expiry.getMonth(), expiry.getDate());
    const diffDays = Math.round(
      (expiryMidnight.getTime() - todayMidnight.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (diffDays < 0) {
      return { label: 'Expired', classes: 'bg-red-50 text-red-700' };
    }
    if (diffDays <= 30) {
      return {
        label: diffDays === 0 ? 'Expires today' : `Expires in ${diffDays}d`,
        classes: 'bg-amber-50 text-amber-800',
      };
    }
    return { label: `${diffDays}d left`, classes: 'bg-emerald-50 text-emerald-700' };
  });

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.reloadAll();
  }

  reloadAll(): void {
    const assetId = Number(this.id());
    if (!Number.isFinite(assetId) || assetId <= 0) {
      this.loading.set(false);
      this.errorMessage.set('Invalid asset ID.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.assetsApi.getById(assetId).subscribe({
      next: (detail) => {
        this.asset.set(detail);
        this.loading.set(false);
        this.loadFieldTemplate(detail.categoryId);
        this.loadHistory(detail.id);
        this.loadAssignments(detail.id);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(extractApiError(err, 'Failed to load asset details.').message);
      },
    });
  }

  protected imageUrl(path: string | null): string | null {
    return path ? `${environment.apiBaseUrl}${path}` : null;
  }

  protected onAssignmentsPageChange(nextPage: number): void {
    this.assignmentsPage.set(nextPage);
    const assetId = this.asset()?.id;
    if (assetId) {
      this.loadAssignments(assetId);
    }
  }

  protected onAssignmentsPageSizeChange(nextSize: number): void {
    this.assignmentsPageSize.set(nextSize);
    this.assignmentsPage.set(1);
    const assetId = this.asset()?.id;
    if (assetId) {
      this.loadAssignments(assetId);
    }
  }

  protected onDialogCompleted(modal: 'assign' | 'collect' | 'repair' | 'repaired' | 'retire'): void {
    switch (modal) {
      case 'assign':
        this.assignModalOpen.set(false);
        break;
      case 'collect':
        this.collectModalOpen.set(false);
        break;
      case 'repair':
        this.repairModalOpen.set(false);
        break;
      case 'repaired':
        this.markRepairedModalOpen.set(false);
        break;
      case 'retire':
        this.retireModalOpen.set(false);
        break;
    }
    this.reloadAll();
  }

  protected onConfirmDelete(): void {
    const current = this.asset();
    if (!current) {
      return;
    }

    this.deleting.set(true);
    this.assetsApi.delete(current.id).subscribe({
      next: (message) => {
        this.deleting.set(false);
        this.deleteConfirmOpen.set(false);
        this.toastService.success(message || 'Asset deleted.');
        void this.router.navigate(['/assets']);
      },
      error: (err: unknown) => {
        this.deleting.set(false);
        this.deleteConfirmOpen.set(false);
        this.toastService.error(extractApiError(err, 'Failed to delete asset.').message);
      },
    });
  }

  // #endregion

  // #region Private Methods

  private loadFieldTemplate(categoryId: number): void {
    this.categoriesApi.getFieldTemplate(categoryId).subscribe({
      next: (fields) => this.templateFields.set(fields),
      error: () => this.templateFields.set([]),
    });
  }

  private loadHistory(assetId: number): void {
    this.historyLoading.set(true);
    this.assetsApi.getHistory(assetId, { page: 1, pageSize: 100 }).subscribe({
      next: (res) => {
        this.history.set(res.items);
        this.historyLoading.set(false);
      },
      error: () => this.historyLoading.set(false),
    });
  }

  private loadAssignments(assetId: number): void {
    this.assignmentsLoading.set(true);
    this.assetsApi
      .getAssignments(assetId, {
        page: this.assignmentsPage(),
        pageSize: this.assignmentsPageSize(),
      })
      .subscribe({
        next: (res) => {
          this.assignments.set(res);
          this.assignmentsLoading.set(false);
        },
        error: () => this.assignmentsLoading.set(false),
      });
  }

  // #endregion
}
