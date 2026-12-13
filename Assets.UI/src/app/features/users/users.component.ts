import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { Ban, KeyRound, LucideAngularModule, Pencil, Plus, Search } from 'lucide-angular';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { UsersApi } from '../../core/api/users.api';
import { PagedResult, UserDto } from '../../core/models';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { SkeletonComponent } from '../../shared/components/skeleton/skeleton.component';
import { LocalDateTimePipe } from '../../shared/pipes/local-date-time.pipe';
import { extractApiError } from '../../shared/utils/error.util';
import {
  UserCreateModalComponent,
  UserEditModalComponent,
  UserResetPasswordModalComponent,
} from './user-modals/user-modals.component';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    LucideAngularModule,
    PageHeaderComponent,
    SkeletonComponent,
    EmptyStateComponent,
    PaginationComponent,
    ConfirmDialogComponent,
    LocalDateTimePipe,
    UserCreateModalComponent,
    UserEditModalComponent,
    UserResetPasswordModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './users.component.html',
})
export class UsersComponent implements OnInit, OnDestroy {
  // #region Fields

  protected readonly Plus = Plus;
  protected readonly Search = Search;
  protected readonly Pencil = Pencil;
  protected readonly KeyRound = KeyRound;
  protected readonly Ban = Ban;

  private readonly usersApi = inject(UsersApi);
  private readonly toastService = inject(ToastService);

  private readonly search$ = new Subject<string>();
  private searchSub?: Subscription;

  protected readonly paged = signal<PagedResult<UserDto> | null>(null);
  protected readonly loading = signal(true);
  protected readonly searchText = signal('');
  protected readonly page = signal(1);
  protected readonly pageSize = signal(20);

  protected readonly createModalOpen = signal(false);
  protected readonly editingUser = signal<UserDto | null>(null);
  protected readonly resetTarget = signal<UserDto | null>(null);
  protected readonly deactivateTarget = signal<UserDto | null>(null);
  protected readonly deactivating = signal(false);

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.searchSub = this.search$
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((term) => {
        this.searchText.set(term);
        this.page.set(1);
        this.loadUsers();
      });

    this.loadUsers();
  }

  ngOnDestroy(): void {
    this.searchSub?.unsubscribe();
  }

  protected onSearchInput(event: Event): void {
    this.search$.next((event.target as HTMLInputElement).value);
  }

  protected onPageChange(nextPage: number): void {
    this.page.set(nextPage);
    this.loadUsers();
  }

  protected onPageSizeChange(nextSize: number): void {
    this.pageSize.set(nextSize);
    this.page.set(1);
    this.loadUsers();
  }

  protected onCreateSaved(): void {
    this.createModalOpen.set(false);
    this.loadUsers();
  }

  protected onEditSaved(): void {
    this.editingUser.set(null);
    this.loadUsers();
  }

  protected onConfirmDeactivate(): void {
    const target = this.deactivateTarget();
    if (!target) {
      return;
    }

    this.deactivating.set(true);
    this.usersApi.deactivate(target.id).subscribe({
      next: (message) => {
        this.deactivating.set(false);
        this.deactivateTarget.set(null);
        this.toastService.success(message || 'User deactivated.');
        this.loadUsers();
      },
      error: (err: unknown) => {
        this.deactivating.set(false);
        this.deactivateTarget.set(null);
        this.toastService.error(extractApiError(err, 'Failed to deactivate user.').message);
      },
    });
  }

  // #endregion

  // #region Private Methods

  private loadUsers(): void {
    this.loading.set(true);
    this.usersApi
      .getPaged({
        page: this.page(),
        pageSize: this.pageSize(),
        search: this.searchText().trim() || undefined,
        sortBy: 'fullname',
        sortDirection: 'asc',
      })
      .subscribe({
        next: (result) => {
          this.paged.set(result);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          this.loading.set(false);
          this.toastService.error(extractApiError(err, 'Failed to load users.').message);
        },
      });
  }

  // #endregion
}
