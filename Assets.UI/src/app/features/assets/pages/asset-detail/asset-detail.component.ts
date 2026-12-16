import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import {
  Archive,
  ArrowLeftRight,
  CheckCircle2,
  LucideAngularModule,
  Pencil,
  Trash2,
  UserPlus,
  Wrench,
} from 'lucide-angular';
import { ASSET_SCOPE } from '../../../../core/models';
import { ScopeActions } from '../../../../core/state/scope/scope.actions';
import { selectAssetScope } from '../../../../core/state/scope/scope.selectors';
import { ConditionBadgeComponent } from '../../../../shared/components/condition-badge/condition-badge.component';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { TimelineComponent } from '../../../../shared/components/timeline/timeline.component';
import { LocalDateTimePipe } from '../../../../shared/pipes/local-date-time.pipe';
import { AssetAssignmentsTabComponent } from '../../components/asset-assignments-tab/asset-assignments-tab.component';
import { AssetHeroCardComponent } from '../../components/asset-hero-card/asset-hero-card.component';
import { AssignAssetModalComponent } from '../../dialogs/assign-asset-modal/assign-asset-modal.component';
import { CollectAssetModalComponent } from '../../dialogs/collect-asset-modal/collect-asset-modal.component';
import { MarkRepairedModalComponent } from '../../dialogs/mark-repaired-modal/mark-repaired-modal.component';
import { RetireAssetModalComponent } from '../../dialogs/retire-asset-modal/retire-asset-modal.component';
import { SendToRepairModalComponent } from '../../dialogs/send-to-repair-modal/send-to-repair-modal.component';
import { AssetsActions } from '../../state/assets.actions';
import {
  selectAssetAssignments,
  selectAssetAssignmentsLoading,
  selectAssetDeleteStatus,
  selectAssetHistory,
  selectAssetHistoryLoading,
  selectAssetTemplateFields,
  selectDetailAsset,
  selectDetailError,
  selectDetailLoading,
} from '../../state/assets.selectors';
import {
  SpecEntry,
  WarrantyStatusBadge,
  buildSpecEntries,
  computeWarrantyStatus,
} from './asset-detail.util';

@Component({
  selector: 'app-asset-detail',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    PageHeaderComponent,
    SkeletonComponent,
    ConditionBadgeComponent,
    TimelineComponent,
    ConfirmDialogComponent,
    LocalDateTimePipe,
    AssetHeroCardComponent,
    AssetAssignmentsTabComponent,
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

  private readonly store = inject(Store);

  readonly id = input.required<string>();

  protected readonly asset = this.store.selectSignal(selectDetailAsset);
  private readonly scope = this.store.selectSignal(selectAssetScope);
  protected readonly templateFields = this.store.selectSignal(selectAssetTemplateFields);
  protected readonly history = this.store.selectSignal(selectAssetHistory);
  protected readonly assignments = this.store.selectSignal(selectAssetAssignments);

  protected readonly loading = this.store.selectSignal(selectDetailLoading);
  protected readonly historyLoading = this.store.selectSignal(selectAssetHistoryLoading);
  protected readonly assignmentsLoading = this.store.selectSignal(selectAssetAssignmentsLoading);
  private readonly storeError = this.store.selectSignal(selectDetailError);
  private readonly invalidIdError = signal<string | null>(null);
  protected readonly errorMessage = computed(() => this.invalidIdError() ?? this.storeError());

  private readonly deleteStatus = this.store.selectSignal(selectAssetDeleteStatus);
  protected readonly deleting = computed(() => this.deleteStatus() === 'pending');

  protected readonly activeTab = signal<'timeline' | 'assignments'>('timeline');
  protected readonly assignmentsPage = signal(1);
  protected readonly assignmentsPageSize = signal(10);

  protected readonly assignModalOpen = signal(false);
  protected readonly collectModalOpen = signal(false);
  protected readonly repairModalOpen = signal(false);
  protected readonly markRepairedModalOpen = signal(false);
  protected readonly retireModalOpen = signal(false);
  protected readonly deleteConfirmOpen = signal(false);

  protected readonly specEntries = computed<SpecEntry[]>(() =>
    buildSpecEntries(this.asset()?.specs, this.templateFields()),
  );

  protected readonly warrantyStatus = computed<WarrantyStatusBadge | null>(() =>
    computeWarrantyStatus(this.asset()?.warrantyExpiryDate),
  );

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      const detail = this.asset();
      if (detail) {
        untracked(() => {
          const targetScope = detail.isClientAsset ? ASSET_SCOPE.Client : ASSET_SCOPE.Company;
          if (this.scope() !== targetScope) {
            this.store.dispatch(ScopeActions.setScope({ scope: targetScope }));
          }
          this.loadAssignments(detail.id);
        });
      }
    });

    effect(() => {
      const status = this.deleteStatus();
      if (
        (status === 'succeeded' || status === 'failed') &&
        untracked(() => this.deleteConfirmOpen())
      ) {
        untracked(() => {
          this.deleteConfirmOpen.set(false);
          this.store.dispatch(AssetsActions.resetDeleteStatus());
        });
      }
    });
  }

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.store.dispatch(AssetsActions.clearDetailState());
    this.reloadAll();
  }

  reloadAll(): void {
    const assetId = Number(this.id());
    if (!Number.isFinite(assetId) || assetId <= 0) {
      this.invalidIdError.set('Invalid asset ID.');
      return;
    }

    this.invalidIdError.set(null);
    this.store.dispatch(AssetsActions.loadAssetDetail({ assetId }));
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

    this.store.dispatch(AssetsActions.resetDeleteStatus());
    this.store.dispatch(AssetsActions.deleteAsset({ id: current.id }));
  }

  // #endregion

  // #region Private Methods

  private loadAssignments(assetId: number): void {
    this.store.dispatch(
      AssetsActions.loadAssetAssignments({
        assetId,
        request: {
          page: this.assignmentsPage(),
          pageSize: this.assignmentsPageSize(),
        },
      }),
    );
  }

  // #endregion
}
