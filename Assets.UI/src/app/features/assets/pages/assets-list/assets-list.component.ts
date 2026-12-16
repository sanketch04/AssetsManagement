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
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { LucideAngularModule, Plus, Search } from 'lucide-angular';
import { combineLatest } from 'rxjs';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import {
  ASSET_CONDITIONS,
  ASSET_SCOPE,
  ASSET_STATUSES,
  AssetCondition,
  AssetScope,
  AssetStatus,
} from '../../../../core/models';
import { ScopeActions } from '../../../../core/state/scope/scope.actions';
import { selectAssetScope, selectIsClientScope } from '../../../../core/state/scope/scope.selectors';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { AssetsTableComponent } from '../../components/assets-table/assets-table.component';
import { AssetFormModalComponent } from '../../dialogs/asset-form-modal/asset-form-modal.component';
import { AssetsActions } from '../../state/assets.actions';
import {
  selectAssetCategories,
  selectAssetCategoriesLoaded,
  selectAssetClients,
  selectAssetsListLoading,
  selectAssetsPaged,
} from '../../state/assets.selectors';

type AssignedTab = 'all' | 'assigned' | 'unassigned';

@Component({
  selector: 'app-assets-list',
  standalone: true,
  imports: [
    LucideAngularModule,
    PageHeaderComponent,
    SkeletonComponent,
    EmptyStateComponent,
    AssetsTableComponent,
    AssetFormModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './assets-list.component.html',
})
export class AssetsListComponent implements OnInit, OnDestroy {
  // #region Fields

  protected readonly Plus = Plus;
  protected readonly Search = Search;
  protected readonly statuses = ASSET_STATUSES;
  protected readonly conditions = ASSET_CONDITIONS;

  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly search$ = new Subject<string>();
  private readonly warrantyDays$ = new Subject<number | null>();
  private readonly subs = new Subscription();

  protected readonly paged = this.store.selectSignal(selectAssetsPaged);
  protected readonly categories = this.store.selectSignal(selectAssetCategories);
  protected readonly clients = this.store.selectSignal(selectAssetClients);
  protected readonly loading = this.store.selectSignal(selectAssetsListLoading);
  protected readonly scope = this.store.selectSignal(selectAssetScope);
  protected readonly isClientScope = this.store.selectSignal(selectIsClientScope);

  protected readonly assignedTab = signal<AssignedTab>('all');
  protected readonly searchText = signal('');

  protected readonly categoryFilter = signal<number | null>(null);
  protected readonly clientIdFilter = signal<number | null>(null);
  protected readonly statusFilter = signal<AssetStatus | null>(null);

  protected readonly conditionFilter = signal<AssetCondition | null>(null);
  protected readonly warrantyDaysFilter = signal<number | null>(null);
  protected readonly page = signal(1);
  protected readonly pageSize = signal(20);
  protected readonly sortBy = signal('createdon');
  protected readonly sortDirection = signal<'asc' | 'desc'>('desc');
  protected readonly addModalOpen = signal(false);

  private explicitCategoryInUrl = false;
  private explicitStatusInUrl = false;
  private defaultsApplied = false;
  private initializedScope?: AssetScope;

  protected readonly hasActiveFilters = computed(() =>
    Boolean(
      this.assignedTab() !== 'all' ||
        this.searchText().trim() ||
        this.categoryFilter() !== null ||
        (this.isClientScope() && this.clientIdFilter() !== null) ||
        this.statusFilter() !== null ||
        this.conditionFilter() !== null ||
        this.warrantyDaysFilter() !== null,
    ),
  );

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
          if (currentScope === ASSET_SCOPE.Company) {
            this.clientIdFilter.set(null);
          } else {
            this.store.dispatch(AssetsActions.loadListClients());
          }
          this.page.set(1);
          this.syncUrlAndLoad();
        }
      });
    });
  }

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.readInitialQueryParams();
    this.initializedScope = this.scope();
    this.store.dispatch(AssetsActions.loadListCategories());
    if (this.isClientScope()) {
      this.store.dispatch(AssetsActions.loadListClients());
    }

    this.subs.add(
      this.search$.pipe(debounceTime(300), distinctUntilChanged()).subscribe((term) => {
        this.searchText.set(term);
        this.page.set(1);
        this.syncUrlAndLoad();
      }),
    );

    this.subs.add(
      this.warrantyDays$.pipe(debounceTime(300), distinctUntilChanged()).subscribe((days) => {
        this.warrantyDaysFilter.set(days);
        this.page.set(1);
        this.syncUrlAndLoad();
      }),
    );

    // Apply defaults once categories are loaded without firing an extra duplicate GET /api/assets call.
    const catSub = combineLatest([
      this.store.select(selectAssetCategories),
      this.store.select(selectAssetCategoriesLoaded),
    ]).subscribe(([cats, loaded]) => {
      if (this.defaultsApplied || !loaded) {
        return;
      }

      // Default status -> Available (matched case-insensitively against ASSET_STATUSES)
      if (!this.explicitStatusInUrl && this.statusFilter() === null) {
        const available = ASSET_STATUSES.find(
          (s) => String(s).toLowerCase() === 'available',
        );
        if (available) {
          this.statusFilter.set(available);
        }
      }

      // Default category -> Laptop (needs categories loaded to get its id)
      if (!this.explicitCategoryInUrl && this.categoryFilter() === null && cats.length) {
        const laptop = cats.find((c) => c.name.trim().toLowerCase() === 'laptop');
        if (laptop) {
          this.categoryFilter.set(laptop.id);
        }
      }

      this.defaultsApplied = true;
      this.page.set(1);
      this.syncUrlAndLoad();
    });
    this.subs.add(catSub);
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  protected setAssignedTab(tab: AssignedTab): void {
    this.assignedTab.set(tab);
    this.page.set(1);
    this.syncUrlAndLoad();
  }

  protected onSearchInput(event: Event): void {
    this.search$.next((event.target as HTMLInputElement).value);
  }

  protected onCategoryChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.explicitCategoryInUrl = true;
    this.categoryFilter.set(val ? Number(val) : null);
    this.page.set(1);
    this.syncUrlAndLoad();
  }

  protected onClientChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.clientIdFilter.set(val ? Number(val) : null);
    this.page.set(1);
    this.syncUrlAndLoad();
  }

  protected onStatusChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.explicitStatusInUrl = true;
    const matched = ASSET_STATUSES.find(
      (s) => String(s).toLowerCase() === val.toLowerCase(),
    );
    this.statusFilter.set(matched ?? null);
    this.page.set(1);
    this.syncUrlAndLoad();
  }

  protected onConditionChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value as AssetCondition | '';
    this.conditionFilter.set(val || null);
    this.page.set(1);
    this.syncUrlAndLoad();
  }

  protected onWarrantyDaysInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value.trim();
    const parsed = raw ? Number(raw) : null;
    this.warrantyDays$.next(parsed && parsed > 0 ? parsed : null);
  }

  protected toggleSort(column: string): void {
    if (this.sortBy() === column) {
      this.sortDirection.update((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortBy.set(column);
      this.sortDirection.set('asc');
    }
    this.page.set(1);
    this.syncUrlAndLoad();
  }

  protected clearFilters(): void {
    this.assignedTab.set('all');
    this.searchText.set('');
    this.clientIdFilter.set(null);
    this.conditionFilter.set(null);
    this.warrantyDaysFilter.set(null);

    const laptop = this.categories().find((c) => c.name.trim().toLowerCase() === 'laptop');
    this.categoryFilter.set(laptop ? laptop.id : null);

    const available = ASSET_STATUSES.find(
      (s) => String(s).toLowerCase() === 'available',
    );
    this.statusFilter.set(available ?? null);

    this.explicitCategoryInUrl = false;
    this.explicitStatusInUrl = false;

    this.page.set(1);
    this.syncUrlAndLoad();
  }

  protected onPageChange(nextPage: number): void {
    this.page.set(nextPage);
    this.syncUrlAndLoad();
  }

  protected onPageSizeChange(nextSize: number): void {
    this.pageSize.set(nextSize);
    this.page.set(1);
    this.syncUrlAndLoad();
  }

  protected openAddModal(): void {
    this.addModalOpen.set(true);
  }

  protected onAssetCreated(): void {
    this.addModalOpen.set(false);
    this.loadAssets();
  }

  protected formatEnumLabel(value: string): string {
    return value.replace(/([a-z])([A-Z])/g, '$1 $2');
  }

  // #endregion

  // #region Private Methods

  private readInitialQueryParams(): void {
    const q = this.route.snapshot.queryParamMap;

    const isAssigned = q.get('isAssigned');
    if (isAssigned === 'true') {
      this.assignedTab.set('assigned');
    } else if (isAssigned === 'false') {
      this.assignedTab.set('unassigned');
    }

    const search = q.get('search');
    if (search) {
      this.searchText.set(search);
    }

    const categoryId = Number(q.get('categoryId'));
    if (Number.isFinite(categoryId) && categoryId > 0) {
      this.explicitCategoryInUrl = true;
      this.categoryFilter.set(categoryId);
    }

    const clientId = Number(q.get('clientId'));
    if (Number.isFinite(clientId) && clientId > 0) {
      this.clientIdFilter.set(clientId);
      this.store.dispatch(ScopeActions.setScope({ scope: ASSET_SCOPE.Client }));
    }

    const statusParam = q.get('status');
    if (statusParam) {
      const matched = ASSET_STATUSES.find(
        (s) => String(s).toLowerCase() === statusParam.toLowerCase(),
      );
      if (matched) {
        this.explicitStatusInUrl = true;
        this.statusFilter.set(matched);
      }
    }

    const condition = q.get('condition') as AssetCondition | null;
    if (condition && ASSET_CONDITIONS.includes(condition)) {
      this.conditionFilter.set(condition);
    }

    const warrantyDays = Number(q.get('warrantyExpiringInDays'));
    if (Number.isFinite(warrantyDays) && warrantyDays > 0) {
      this.warrantyDaysFilter.set(warrantyDays);
    }

    const page = Number(q.get('page'));
    if (Number.isFinite(page) && page >= 1) {
      this.page.set(page);
    }

    const pageSize = Number(q.get('pageSize'));
    if (Number.isFinite(pageSize) && pageSize >= 1 && pageSize <= 100) {
      this.pageSize.set(pageSize);
    }

    const sortBy = q.get('sortBy');
    if (sortBy) {
      this.sortBy.set(sortBy);
    }

    const sortDirection = q.get('sortDirection');
    if (sortDirection === 'asc' || sortDirection === 'desc') {
      this.sortDirection.set(sortDirection);
    }
  }

  private syncUrlAndLoad(): void {
    const tab = this.assignedTab();
    const isAssigned = tab === 'assigned' ? 'true' : tab === 'unassigned' ? 'false' : null;

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        isAssigned,
        search: this.searchText().trim() || null,
        categoryId: this.categoryFilter(),
        clientId: this.isClientScope() ? this.clientIdFilter() : null,
        status: this.statusFilter(),
        condition: this.conditionFilter(),
        warrantyExpiringInDays: this.warrantyDaysFilter(),
        page: this.page() > 1 ? this.page() : null,
        pageSize: this.pageSize() !== 20 ? this.pageSize() : null,
        sortBy: this.sortBy() !== 'createdon' ? this.sortBy() : null,
        sortDirection: this.sortDirection() !== 'desc' ? this.sortDirection() : null,
      },
      replaceUrl: true,
    });

    this.loadAssets();
  }

  private loadAssets(): void {
    const tab = this.assignedTab();
    const isAssigned = tab === 'assigned' ? true : tab === 'unassigned' ? false : undefined;

    this.store.dispatch(
      AssetsActions.loadAssets({
        query: {
          scope: this.scope(),
          page: this.page(),
          pageSize: this.pageSize(),
          search: this.searchText().trim() || undefined,
          categoryId: this.categoryFilter() ?? undefined,
          clientId: this.isClientScope() ? (this.clientIdFilter() ?? undefined) : undefined,
          status: this.statusFilter() ?? undefined,
          condition: this.conditionFilter() ?? undefined,
          warrantyExpiringInDays: this.warrantyDaysFilter() ?? undefined,
          isAssigned,
          sortBy: this.sortBy(),
          sortDirection: this.sortDirection(),
        },
      }),
    );
  }

  // #endregion
}