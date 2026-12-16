import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Package } from 'lucide-angular';
import { environment } from '../../../../../environments/environment';
import { AssetDetailDto } from '../../../../core/models';
import { ConditionBadgeComponent } from '../../../../shared/components/condition-badge/condition-badge.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { LocalDateTimePipe } from '../../../../shared/pipes/local-date-time.pipe';
import { LocalDatePipe } from '../../../../shared/pipes/local-date.pipe';
import { MoneyPipe } from '../../../../shared/pipes/money.pipe';
import { WarrantyStatusBadge } from '../../pages/asset-detail/asset-detail.util';

@Component({
  selector: 'app-asset-hero-card',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    StatusBadgeComponent,
    ConditionBadgeComponent,
    MoneyPipe,
    LocalDatePipe,
    LocalDateTimePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './asset-hero-card.component.html',
})
export class AssetHeroCardComponent {
  // #region Fields

  protected readonly Package = Package;

  readonly asset = input.required<AssetDetailDto>();
  readonly warrantyStatus = input<WarrantyStatusBadge | null>(null);

  protected readonly imageUrl = computed(() => {
    const path = this.asset().imagePath;
    return path ? `${environment.apiBaseUrl}${path}` : null;
  });

  // #endregion
}
