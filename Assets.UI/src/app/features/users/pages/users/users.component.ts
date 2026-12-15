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
import { Ban, KeyRound, LucideAngularModule, Pencil, Plus, Search } from 'lucide-angular';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { UserDto } from '../../../../core/models';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { LocalDateTimePipe } from '../../../../shared/pipes/local-date-time.pipe';
import { UserCreateModalComponent } from '../../dialogs/user-create-modal/user-create-modal.component';
import { UserEditModalComponent } from '../../dialogs/user-edit-modal/user-edit-modal.component';
import { UserResetPasswordModalComponent } from '../../dialogs/user-reset-password-modal/user-reset-password-modal.component';
import { UsersActions } from '../../state/users.actions';
import {
  selectUserDeactivateStatus,
  selectUsersLoading,
  selectUsersPaged,
} from '../../state/users.selectors';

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

  private readonly store = inject(Store);

  private readonly search$ = new Subject<string>();
  private searchSub?: Subscription;

  protected readonly paged = this.store.selectSignal(selectUsersPaged);
  protected readonly loading = this.store.selectSignal(selectUsersLoading);
  private readonly deactivateStatus = this.store.selectSignal(selectUserDeactivateStatus);

  protected readonly searchText = signal('');
  protected readonly page = signal(1);
  protected readonly pageSize = signal(20);

  protected readonly createModalOpen = signal(false);
  protected readonly editingUser = signal<UserDto | null>(null);
  protected readonly resetTarget = signal<UserDto | null>(null);
  protected readonly deactivateTarget = signal<UserDto | null>(null);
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
          this.store.dispatch(UsersActions.resetDeactivateStatus());
          if (status === 'succeeded') {
            this.loadUsers();
          }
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
    this.store.dispatch(UsersActions.resetDeactivateStatus());
    this.store.dispatch(UsersActions.deactivateUser({ id: target.id }));
  }

  // #endregion

  // #region Private Methods

  private loadUsers(): void {
    this.store.dispatch(
      UsersActions.loadUsers({
        query: {
          page: this.page(),
          pageSize: this.pageSize(),
          search: this.searchText().trim() || undefined,
          sortBy: 'fullname',
          sortDirection: 'asc',
        },
      }),
    );
  }

  // #endregion
}
