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
import { Store } from '@ngrx/store';
import { Ban, LucideAngularModule, Pencil, Plus, Search } from 'lucide-angular';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { CategoryDto } from '../../../../core/models';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { CategoryFormModalComponent } from '../../dialogs/category-form-modal/category-form-modal.component';
import { CategoriesActions } from '../../state/categories.actions';
import {
  selectCategoriesLoading,
  selectCategoriesPaged,
  selectCategoryDeactivateStatus,
} from '../../state/categories.selectors';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [
    LucideAngularModule,
    PageHeaderComponent,
    SkeletonComponent,
    EmptyStateComponent,
    PaginationComponent,
    ConfirmDialogComponent,
    CategoryFormModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './categories.component.html',
})
export class CategoriesComponent implements OnInit, OnDestroy {
  // #region Fields

  protected readonly Plus = Plus;
  protected readonly Search = Search;
  protected readonly Pencil = Pencil;
  protected readonly Ban = Ban;

  private readonly store = inject(Store);

  private readonly search$ = new Subject<string>();
  private searchSub?: Subscription;

  protected readonly paged = this.store.selectSignal(selectCategoriesPaged);
  protected readonly loading = this.store.selectSignal(selectCategoriesLoading);
  private readonly deactivateStatus = this.store.selectSignal(selectCategoryDeactivateStatus);

  protected readonly page = signal(1);
  protected readonly pageSize = signal(20);
  protected readonly searchText = signal('');
  protected readonly activeFilter = signal<'all' | 'true' | 'false'>('all');

  protected readonly modalOpen = signal(false);
  protected readonly editingCategory = signal<CategoryDto | null>(null);
  protected readonly deactivateTarget = signal<CategoryDto | null>(null);
  protected readonly deactivating = computed(() => this.deactivateStatus() === 'pending');

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      if (this.deactivateStatus() === 'succeeded' && untracked(() => this.deactivateTarget() !== null)) {
        untracked(() => {
          this.deactivateTarget.set(null);
          this.store.dispatch(CategoriesActions.resetDeactivateStatus());
          this.loadCategories();
        });
      }
    });
  }

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.searchSub = this.search$
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((term) => {
        this.searchText.set(term);
        this.page.set(1);
        this.loadCategories();
      });

    this.loadCategories();
  }

  ngOnDestroy(): void {
    this.searchSub?.unsubscribe();
  }

  protected onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.search$.next(value);
  }

  protected onActiveFilterChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as 'all' | 'true' | 'false';
    this.activeFilter.set(value);
    this.page.set(1);
    this.loadCategories();
  }

  protected onPageChange(nextPage: number): void {
    this.page.set(nextPage);
    this.loadCategories();
  }

  protected onPageSizeChange(nextSize: number): void {
    this.pageSize.set(nextSize);
    this.page.set(1);
    this.loadCategories();
  }

  protected openCreate(): void {
    this.editingCategory.set(null);
    this.modalOpen.set(true);
  }

  protected openEdit(category: CategoryDto): void {
    this.editingCategory.set(category);
    this.modalOpen.set(true);
  }

  protected onModalSaved(): void {
    this.modalOpen.set(false);
    this.loadCategories();
  }

  protected confirmDeactivate(category: CategoryDto): void {
    this.store.dispatch(CategoriesActions.resetDeactivateStatus());
    this.deactivateTarget.set(category);
  }

  protected onConfirmDeactivate(): void {
    const target = this.deactivateTarget();
    if (!target) {
      return;
    }
    this.store.dispatch(CategoriesActions.deactivateCategory({ id: target.id }));
  }

  // #endregion

  // #region Private Methods

  private loadCategories(): void {
    const activeVal = this.activeFilter();
    const isActive = activeVal === 'all' ? undefined : activeVal === 'true';

    this.store.dispatch(
      CategoriesActions.loadCategories({
        query: {
          page: this.page(),
          pageSize: this.pageSize(),
          search: this.searchText().trim() || undefined,
          sortBy: 'name',
          sortDirection: 'asc',
          isActive,
        },
      }),
    );
  }

  // #endregion
}
