import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArrowLeft, LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="min-w-0">
        @if (backTo()) {
          <a
            [routerLink]="backTo()"
            class="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded"
          >
            <lucide-icon [img]="ArrowLeft" class="h-3.5 w-3.5" />
            {{ backLabel() }}
          </a>
        }
        <h1 class="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl truncate">
          {{ title() }}
        </h1>
        @if (subtitle()) {
          <p class="mt-1 text-sm text-slate-500">{{ subtitle() }}</p>
        }
      </div>
      <div class="flex flex-wrap items-center gap-2.5 shrink-0">
        <ng-content />
      </div>
    </div>
  `,
})
export class PageHeaderComponent {
  // #region Fields

  protected readonly ArrowLeft = ArrowLeft;

  readonly title = input.required<string>();
  readonly subtitle = input<string | null>(null);
  readonly backTo = input<string | unknown[] | null>(null);
  readonly backLabel = input('Back');

  // #endregion
}
