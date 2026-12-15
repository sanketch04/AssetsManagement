import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AssetStatus } from '../../../core/models';
import { BadgeConfig, STATUS_MAP } from './status-badge.config';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './status-badge.component.html',
})
export class StatusBadgeComponent {
  // #region Fields

  readonly status = input.required<AssetStatus>();

  readonly config = computed<BadgeConfig>(() => STATUS_MAP[this.status()] ?? STATUS_MAP.Available);

  // #endregion
}
