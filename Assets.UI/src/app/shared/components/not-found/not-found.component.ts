import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <p class="text-sm font-semibold text-indigo-600">404</p>
      <h1 class="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Page not found</h1>
      <p class="mt-2 max-w-md text-sm text-slate-500">
        The page you are looking for does not exist or has been moved.
      </p>
      <a
        routerLink="/dashboard"
        class="mt-6 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
      >
        Back to dashboard
      </a>
    </div>
  `,
})
export class NotFoundComponent {}
