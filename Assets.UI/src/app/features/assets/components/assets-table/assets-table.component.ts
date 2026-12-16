import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArrowUpDown, Eye, LucideAngularModule, Package, Pencil } from 'lucide-angular';
import { environment } from '../../../../../environments/environment';
import { AssetListDto, PagedResult } from '../../../../core/models';
import { ConditionBadgeComponent } from '../../../../shared/components/condition-badge/condition-badge.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { LocalDatePipe } from '../../../../shared/pipes/local-date.pipe';
import { MoneyPipe } from '../../../../shared/pipes/money.pipe';

@Component({
  selector: 'app-assets-table',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    PaginationComponent,
    StatusBadgeComponent,
    ConditionBadgeComponent,
    MoneyPipe,
    LocalDatePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './assets-table.component.html',
})
export class AssetsTableComponent {
  // #region Fields

  protected readonly ArrowUpDown = ArrowUpDown;
  protected readonly Package = Package;
  protected readonly Eye = Eye;
  protected readonly Pencil = Pencil;

  readonly paged = input.required<PagedResult<AssetListDto>>();
  readonly showCost = input(true);
  readonly showClient = input(false);

  readonly sortToggle = output<string>();
  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();

  // #endregion

  // #region Public Methods

  protected imageUrl(path: string | null): string | null {
    return path ? `${environment.apiBaseUrl}${path}` : null;
  }

  // #endregion
}
