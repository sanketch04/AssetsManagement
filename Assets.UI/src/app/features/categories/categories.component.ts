import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { Ban, LucideAngularModule, Pencil, Plus, Search } from 'lucide-angular';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { CategoriesApi } from '../../core/api/categories.api';
import { CategoryDto, PagedResult } from '../../core/models';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { SkeletonComponent } from '../../shared/components/skeleton/skeleton.component';
import { extractApiError } from '../../shared/utils/error.util';
import { CategoryFormModalComponent } from './category-form-modal/category-form-modal.component';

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

  private readonly categoriesApi = inject(CategoriesApi);
  private readonly toastService = inject(ToastService);

  private readonly search$ = new Subject<string>();
  private searchSub?: Subscription;

  protected readonly paged = signal<PagedResult<CategoryDto> | null>(null);
  protected readonly loading = signal(true);
  protected readonly page = signal(1);
  protected readonly pageSize = signal(20);
  protected readonly searchText = signal('');
  protected readonly activeFilter = signal<'all' | 'true' | 'false'>('all');

  protected readonly modalOpen = signal(false);
  protected readonly editingCategory = signal<CategoryDto | null>(null);
  protected readonly deactivateTarget = signal<CategoryDto | null>(null);
  protected readonly deactivating = signal(false);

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
    this.deactivateTarget.set(category);
  }

  protected onConfirmDeactivate(): void {
    const target = this.deactivateTarget();
    if (!target) {
      return;
    }

    this.deactivating.set(true);
    this.categoriesApi.deactivate(target.id).subscribe({
      next: (message) => {
        this.deactivating.set(false);
        this.deactivateTarget.set(null);
        this.toastService.success(message || 'Category deactivated.');
        this.loadCategories();
      },
      error: (err: unknown) => {
        this.deactivating.set(false);
        this.toastService.error(extractApiError(err, 'Failed to deactivate category.').message);
      },
    });
  }

  // #endregion

  // #region Private Methods

  private loadCategories(): void {
    this.loading.set(true);
    const activeVal = this.activeFilter();
    const isActive = activeVal === 'all' ? undefined : activeVal === 'true';

    this.categoriesApi
      .getPaged({
        page: this.page(),
        pageSize: this.pageSize(),
        search: this.searchText().trim() || undefined,
        sortBy: 'name',
        sortDirection: 'asc',
        isActive,
      })
      .subscribe({
        next: (result) => {
          this.paged.set(result);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          this.loading.set(false);
          this.toastService.error(extractApiError(err, 'Failed to load categories.').message);
        },
      });
  }

  // #endregion
}
