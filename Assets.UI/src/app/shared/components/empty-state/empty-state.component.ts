import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Inbox, LucideAngularModule } from 'lucide-angular';
import { EmptyIconName, ICON_MAP } from './empty-state.config';

export type { EmptyIconName } from './empty-state.config';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './empty-state.component.html',
})
export class EmptyStateComponent {
  // #region Fields

  readonly title = input.required<string>();
  readonly description = input<string | null>(null);
  readonly icon = input<EmptyIconName>('inbox');

  readonly iconData = computed(() => ICON_MAP[this.icon()] ?? Inbox);

  // #endregion
}
