import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { LucideAngularModule, Pencil, Plus } from 'lucide-angular';
import { ASSET_SCOPE } from '../../../../core/models';
import { ScopeActions } from '../../../../core/state/scope/scope.actions';
import { ConditionBadgeComponent } from '../../../../shared/components/condition-badge/condition-badge.component';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { AssetFormModalComponent } from '../../../assets/dialogs/asset-form-modal/asset-form-modal.component';
import { ClientFormModalComponent } from '../../dialogs/client-form-modal/client-form-modal.component';
import { ClientsActions } from '../../state/clients.actions';
import {
  selectClientDetail,
  selectClientDetailAssets,
  selectClientDetailAssetsLoading,
  selectClientDetailError,
  selectClientDetailLoading,
} from '../../state/clients.selectors';

@Component({
  selector: 'app-client-detail',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    PageHeaderComponent,
    SkeletonComponent,
    EmptyStateComponent,
    PaginationComponent,
    StatusBadgeComponent,
    ConditionBadgeComponent,
    ClientFormModalComponent,
    AssetFormModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './client-detail.component.html',
})
export class ClientDetailComponent implements OnInit {
  // #region Fields

  protected readonly Pencil = Pencil;
  protected readonly Plus = Plus;

  private readonly store = inject(Store);

  readonly id = input.required<string>();

  protected readonly client = this.store.selectSignal(selectClientDetail);
  protected readonly assetsPaged = this.store.selectSignal(selectClientDetailAssets);
  protected readonly loading = this.store.selectSignal(selectClientDetailLoading);
  protected readonly assetsLoading = this.store.selectSignal(selectClientDetailAssetsLoading);
  private readonly storeError = this.store.selectSignal(selectClientDetailError);
  private readonly invalidIdError = signal<string | null>(null);
  protected readonly errorMessage = computed(() => this.invalidIdError() ?? this.storeError());

  protected readonly page = signal(1);
  protected readonly pageSize = signal(20);
  protected readonly editModalOpen = signal(false);
  protected readonly addAssetModalOpen = signal(false);

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.store.dispatch(ScopeActions.setScope({ scope: ASSET_SCOPE.Client }));
    this.store.dispatch(ClientsActions.clearDetail());
    this.loadClientDetail();
  }

  protected onEdited(): void {
    this.editModalOpen.set(false);
    this.loadClientDetail();
  }

  protected onAssetCreated(): void {
    this.addAssetModalOpen.set(false);
    this.loadClientDetail();
  }

  protected onPageChange(nextPage: number): void {
    const clientId = this.parseClientId();
    if (!clientId) {
      return;
    }
    this.page.set(nextPage);
    this.store.dispatch(
      ClientsActions.loadClientAssetsPage({
        clientId,
        request: { page: nextPage, pageSize: this.pageSize() },
      }),
    );
  }

  protected onPageSizeChange(nextSize: number): void {
    const clientId = this.parseClientId();
    if (!clientId) {
      return;
    }
    this.pageSize.set(nextSize);
    this.page.set(1);
    this.store.dispatch(
      ClientsActions.loadClientAssetsPage({
        clientId,
        request: { page: 1, pageSize: nextSize },
      }),
    );
  }

  // #endregion

  // #region Private Methods

  private parseClientId(): number | null {
    const clientId = Number(this.id());
    return Number.isFinite(clientId) && clientId > 0 ? clientId : null;
  }

  private loadClientDetail(): void {
    const clientId = this.parseClientId();
    if (!clientId) {
      this.invalidIdError.set('Invalid client ID.');
      return;
    }

    this.invalidIdError.set(null);
    this.store.dispatch(
      ClientsActions.loadClientDetail({
        clientId,
        assetsRequest: { page: this.page(), pageSize: this.pageSize() },
      }),
    );
  }

  // #endregion
}
