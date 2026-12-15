import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Boxes, LogOut, LucideAngularModule, Menu, X } from 'lucide-angular';
import { AuthService } from '../../core/services/auth.service';
import { NAV_ITEMS } from './shell.config';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shell.component.html',
})
export class ShellComponent {
  // #region Fields

  protected readonly Boxes = Boxes;
  protected readonly Menu = Menu;
  protected readonly X = X;
  protected readonly LogOut = LogOut;

  private readonly authService = inject(AuthService);

  protected readonly mobileMenuOpen = signal(false);
  protected readonly currentUser = this.authService.currentUser;

  protected readonly visibleNavItems = computed(() =>
    NAV_ITEMS.filter((item) => !item.superAdminOnly || this.authService.isSuperAdmin()),
  );

  // #endregion

  // #region Public Methods

  protected closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  protected logout(): void {
    this.authService.logout(true);
  }

  // #endregion
}
