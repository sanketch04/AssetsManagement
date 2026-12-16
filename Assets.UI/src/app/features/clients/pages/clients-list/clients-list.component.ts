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
import { Ban, Eye, LucideAngularModule, Pencil, Plus, Search } from 'lucide-angular';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { ASSET_SCOPE, ClientListDto } from '../../../../core/models';
import { ScopeActions } from '../../../../core/state/scope/scope.actions';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { ClientFormModalComponent } from '../../dialogs/client-form-modal/client-form-modal.component';
import { ClientsActions } from '../../state/clients.actions';
import {
  selectClientDeactivateStatus,
  selectClientsLoading,
  selectClientsPaged,
} from '../../state/clients.selectors';

@Component({
  selector: 'app-clients-list',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    PageHeaderComponent,
    SkeletonComponent,
    EmptyStateComponent,
    PaginationComponent,
    ConfirmDialogComponent,
    ClientFormModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './clients-list.component.html',
})
export class ClientsListComponent implements OnInit, OnDestroy {
  // #region Fields

  protected readonly Plus = Plus;
  protected readonly Search = Search;
  protected readonly Eye = Eye;
  protected readonly Pencil = Pencil;
  protected readonly Ban = Ban;

  private readonly store = inject(Store);

  private readonly search$ = new Subject<string>();
  private readonly subs = new Subscription();

  protected readonly paged = this.store.selectSignal(selectClientsPaged);
  protected readonly loading = this.store.selectSignal(selectClientsLoading);
  private readonly deactivateStatus = this.store.selectSignal(selectClientDeactivateStatus);

  protected readonly page = signal(1);
  protected readonly pageSize = signal(20);
  protected readonly searchText = signal('');
  protected readonly activeFilter = signal<'all' | 'true' | 'false'>('all');

  protected readonly modalOpen = signal(false);
  protected readonly editingClient = signal<ClientListDto | null>(null);
  protected readonly deactivateTarget = signal<ClientListDto | null>(null);
  protected readonly deactivating = computed(() => this.deactivateStatus() === 'pending');

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      const status = this.deactivateStatus();
      if (
        (status === 'succeeded' || status === 'failed') &&
        untracked(() => this.deactivateTarget() !== null)
      ) {
        untracked(() => {
          this.deactivateTarget.set(null);
          this.store.dispatch(ClientsActions.resetDeactivateStatus());
          if (status === 'succeeded') {
            this.loadClients();
          }
        });
      }
    });
  }

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.store.dispatch(ScopeActions.setScope({ scope: ASSET_SCOPE.Client }));

    this.subs.add(
      this.search$.pipe(debounceTime(300), distinctUntilChanged()).subscribe((term) => {
        this.searchText.set(term);
        this.page.set(1);
        this.loadClients();
      }),
    );

    this.loadClients();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  protected onSearchInput(event: Event): void {
    this.search$.next((event.target as HTMLInputElement).value);
  }

  protected onActiveFilterChange(event: Event): void {
    this.activeFilter.set((event.target as HTMLSelectElement).value as 'all' | 'true' | 'false');
    this.page.set(1);
    this.loadClients();
  }

  protected clearFilters(): void {
    this.searchText.set('');
    this.activeFilter.set('all');
    this.page.set(1);
    this.loadClients();
  }

  protected openCreate(): void {
    this.editingClient.set(null);
    this.modalOpen.set(true);
  }

  protected openEdit(client: ClientListDto): void {
    this.editingClient.set(client);
    this.modalOpen.set(true);
  }

  protected onModalSaved(): void {
    this.modalOpen.set(false);
    this.loadClients();
  }

  protected confirmDeactivate(client: ClientListDto): void {
    this.deactivateTarget.set(client);
  }

  protected onConfirmDeactivate(): void {
    const target = this.deactivateTarget();
    if (!target || this.deactivating()) {
      return;
    }

    this.store.dispatch(ClientsActions.deactivateClient({ id: target.id }));
  }

  protected onPageChange(nextPage: number): void {
    this.page.set(nextPage);
    this.loadClients();
  }

  protected onPageSizeChange(nextSize: number): void {
    this.pageSize.set(nextSize);
    this.page.set(1);
    this.loadClients();
  }

  // #endregion

  // #region Private Methods

  private loadClients(): void {
    const active = this.activeFilter();
    this.store.dispatch(
      ClientsActions.loadClients({
        query: {
          page: this.page(),
          pageSize: this.pageSize(),
          search: this.searchText().trim() || undefined,
          isActive: active === 'all' ? undefined : active === 'true',
          sortBy: 'name',
          sortDirection: 'asc',
        },
      }),
    );
  }

  // #endregion
}
