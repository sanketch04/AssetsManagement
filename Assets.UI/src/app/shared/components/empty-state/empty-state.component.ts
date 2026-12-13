import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  ClipboardList,
  FolderOpen,
  Inbox,
  LucideAngularModule,
  LucideIconData,
  Package,
  Search,
  Users,
} from 'lucide-angular';

export type EmptyIconName = 'inbox' | 'search' | 'package' | 'users' | 'folder' | 'clipboard';

const ICON_MAP: Record<EmptyIconName, LucideIconData> = {
  inbox: Inbox,
  search: Search,
  package: Package,
  users: Users,
  folder: FolderOpen,
  clipboard: ClipboardList,
};

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <div class="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <lucide-icon [img]="iconData()" class="h-6 w-6" />
      </div>
      <h3 class="mt-4 text-sm font-semibold text-slate-900">{{ title() }}</h3>
      @if (description()) {
        <p class="mt-1 max-w-sm text-sm text-slate-500">{{ description() }}</p>
      }
      <div class="mt-5 flex flex-wrap items-center justify-center gap-2">
        <ng-content />
      </div>
    </div>
  `,
})
export class EmptyStateComponent {
  // #region Fields

  readonly title = input.required<string>();
  readonly description = input<string | null>(null);
  readonly icon = input<EmptyIconName>('inbox');

  readonly iconData = computed(() => ICON_MAP[this.icon()] ?? Inbox);

  // #endregion
}
