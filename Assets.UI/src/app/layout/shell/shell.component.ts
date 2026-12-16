import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { Boxes, Check, ChevronDown, LogOut, LucideAngularModule, Menu, X } from 'lucide-angular';
import { ASSET_SCOPE, AssetScope } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { ScopeActions } from '../../core/state/scope/scope.actions';
import { selectAssetScope, selectIsClientScope } from '../../core/state/scope/scope.selectors';
import { DashboardActions } from '../../features/dashboard/state/dashboard.actions';
import { CLIENT_NAV_ITEMS, NAV_ITEMS, SCOPE_OPTIONS } from './shell.config';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'onDocumentClick($event)',
  },
  templateUrl: './shell.component.html',
})
export class ShellComponent {
  // #region Fields

  protected readonly Boxes = Boxes;
  protected readonly Menu = Menu;
  protected readonly X = X;
  protected readonly LogOut = LogOut;
  protected readonly ChevronDown = ChevronDown;
  protected readonly Check = Check;
  protected readonly scopeOptions = SCOPE_OPTIONS;

  private readonly authService = inject(AuthService);
  private readonly store = inject(Store);
  private readonly router = inject(Router);

  private readonly scopeMenuContainer = viewChild<ElementRef<HTMLElement>>('scopeMenuContainer');
  private readonly scopeTriggerBtn = viewChild<ElementRef<HTMLButtonElement>>('scopeTriggerBtn');
  private readonly scopeOptionEls = viewChildren<ElementRef<HTMLButtonElement>>('scopeOptionEl');

  protected readonly mobileMenuOpen = signal(false);
  protected readonly scopeMenuOpen = signal(false);
  protected readonly activeOptionIndex = signal(0);

  protected readonly currentUser = this.authService.currentUser;
  protected readonly currentScope = this.store.selectSignal(selectAssetScope);
  protected readonly isClientScope = this.store.selectSignal(selectIsClientScope);

  protected readonly currentScopeOption = computed(
    () => SCOPE_OPTIONS.find((opt) => opt.scope === this.currentScope()) ?? SCOPE_OPTIONS[0],
  );

  protected readonly visibleNavItems = computed(() => {
    const items = this.isClientScope() ? CLIENT_NAV_ITEMS : NAV_ITEMS;
    return items.filter((item) => !item.superAdminOnly || this.authService.isSuperAdmin());
  });

  // #endregion

  // #region Public Methods

  protected toggleScopeMenu(): void {
    const willOpen = !this.scopeMenuOpen();
    this.scopeMenuOpen.set(willOpen);
    if (willOpen) {
      const otherScope =
        this.currentScope() === ASSET_SCOPE.Company ? ASSET_SCOPE.Client : ASSET_SCOPE.Company;
      this.store.dispatch(DashboardActions.prefetchSummary({ scope: otherScope }));
      const idx = SCOPE_OPTIONS.findIndex((o) => o.scope === this.currentScope());
      this.activeOptionIndex.set(idx >= 0 ? idx : 0);
      queueMicrotask(() => this.focusOption(this.activeOptionIndex()));
    }
  }

  protected selectScope(scope: AssetScope): void {
    this.scopeMenuOpen.set(false);
    this.closeMobileMenu();

    if (this.currentScope() === scope) {
      return;
    }

    this.store.dispatch(ScopeActions.setScope({ scope }));

    const currentUrl = this.router.url.split('?')[0];
    if (scope === ASSET_SCOPE.Company && currentUrl.startsWith('/clients')) {
      void this.router.navigate(['/dashboard']);
    } else if (/^\/assets\/\d+/.test(currentUrl)) {
      void this.router.navigate(['/assets']);
    }
  }

  protected onScopeTriggerKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.scopeMenuOpen()) {
        this.toggleScopeMenu();
      }
    } else if (event.key === 'Escape' && this.scopeMenuOpen()) {
      event.preventDefault();
      this.scopeMenuOpen.set(false);
    }
  }

  protected onScopeMenuKeydown(event: KeyboardEvent): void {
    const count = SCOPE_OPTIONS.length;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = (this.activeOptionIndex() + 1) % count;
      this.activeOptionIndex.set(next);
      this.focusOption(next);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prev = (this.activeOptionIndex() - 1 + count) % count;
      this.activeOptionIndex.set(prev);
      this.focusOption(prev);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const opt = SCOPE_OPTIONS[this.activeOptionIndex()];
      if (opt) {
        this.selectScope(opt.scope);
        this.scopeTriggerBtn()?.nativeElement.focus();
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.scopeMenuOpen.set(false);
      this.scopeTriggerBtn()?.nativeElement.focus();
    }
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (!this.scopeMenuOpen()) {
      return;
    }
    const container = this.scopeMenuContainer()?.nativeElement;
    if (container && !container.contains(event.target as Node)) {
      this.scopeMenuOpen.set(false);
    }
  }

  protected closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  protected logout(): void {
    this.authService.logout(true);
  }

  // #endregion

  // #region Private Methods

  private focusOption(index: number): void {
    const el = this.scopeOptionEls()[index]?.nativeElement;
    el?.focus();
  }

  // #endregion
}
