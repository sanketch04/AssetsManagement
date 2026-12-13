import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  ArrowLeftRight,
  Boxes,
  FolderTree,
  LayoutDashboard,
  LogOut,
  LucideAngularModule,
  LucideIconData,
  Menu,
  Package,
  ShieldCheck,
  Users,
  X,
} from 'lucide-angular';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  label: string;
  route: string;
  icon: LucideIconData;
  superAdminOnly?: boolean;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Dashboard', route: '/dashboard', icon: LayoutDashboard },
  { label: 'Assets', route: '/assets', icon: Package },
  { label: 'Assignments', route: '/assignments', icon: ArrowLeftRight },
  { label: 'Categories', route: '/categories', icon: FolderTree },
  { label: 'Employees', route: '/employees', icon: Users },
  { label: 'Users', route: '/users', icon: ShieldCheck, superAdminOnly: true },
];

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-slate-50 text-slate-900">
      <!-- Mobile drawer backdrop -->
      @if (mobileMenuOpen()) {
        <div
          class="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          (click)="closeMobileMenu()"
        ></div>
      }

      <!-- Sidebar -->
      <aside
        class="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0"
        [class.translate-x-0]="mobileMenuOpen()"
        [class.-translate-x-full]="!mobileMenuOpen()"
      >
        <div class="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <a routerLink="/dashboard" class="flex items-center gap-2.5 focus:outline-none">
            <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <lucide-icon [img]="Boxes" class="h-5 w-5" />
            </div>
            <div class="leading-tight">
              <span class="block text-sm font-semibold tracking-tight text-slate-900">AssetTrack</span>
              <span class="block text-[11px] font-medium text-slate-500">Inventory &amp; Issue</span>
            </div>
          </a>

          <button
            type="button"
            (click)="closeMobileMenu()"
            aria-label="Close navigation menu"
            class="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <lucide-icon [img]="X" class="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Primary navigation" class="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          @for (item of visibleNavItems(); track item.route) {
            <a
              [routerLink]="item.route"
              routerLinkActive="bg-indigo-50 text-indigo-700 font-semibold"
              (click)="closeMobileMenu()"
              class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <lucide-icon [img]="item.icon" class="h-4 w-4 shrink-0" />
              <span>{{ item.label }}</span>
            </a>
          }
        </nav>

        <div class="border-t border-slate-200 p-4">
          <div class="rounded-xl bg-slate-50 p-3">
            <p class="truncate text-xs font-semibold text-slate-800">{{ currentUser()?.fullName }}</p>
            <p class="truncate text-xs text-slate-500">{{ currentUser()?.email }}</p>
          </div>
        </div>
      </aside>

      <!-- Main content area -->
      <div class="flex min-h-screen flex-col lg:pl-64">
        <header class="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
          <div class="flex items-center gap-3">
            <button
              type="button"
              (click)="mobileMenuOpen.set(true)"
              aria-label="Open navigation menu"
              class="rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 lg:hidden"
            >
              <lucide-icon [img]="Menu" class="h-5 w-5" />
            </button>
            <span class="text-sm font-medium text-slate-500 hidden sm:inline">
              Asset Management System
            </span>
          </div>

          <div class="flex items-center gap-3">
            @if (currentUser(); as user) {
              <div class="flex items-center gap-2.5">
                <div class="hidden text-right sm:block">
                  <p class="text-sm font-medium leading-none text-slate-900">{{ user.fullName }}</p>
                </div>
                <span
                  class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset"
                  [class]="
                    user.role === 'SuperAdmin'
                      ? 'bg-indigo-50 text-indigo-700 ring-indigo-600/20'
                      : 'bg-slate-100 text-slate-700 ring-slate-500/20'
                  "
                >
                  {{ user.role }}
                </span>
              </div>
            }

            <button
              type="button"
              (click)="logout()"
              class="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <lucide-icon [img]="LogOut" class="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main class="flex-1 p-4 sm:p-6 lg:p-8">
          <div class="mx-auto max-w-7xl">
            <router-outlet />
          </div>
        </main>
      </div>
    </div>
  `,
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
