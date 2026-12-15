import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AssetAssignmentDto, PagedResult } from '../../../../core/models';
import { ConditionBadgeComponent } from '../../../../shared/components/condition-badge/condition-badge.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { LocalDateTimePipe } from '../../../../shared/pipes/local-date-time.pipe';

@Component({
  selector: 'app-asset-assignments-tab',
  standalone: true,
  imports: [
    RouterLink,
    SkeletonComponent,
    ConditionBadgeComponent,
    PaginationComponent,
    LocalDateTimePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './asset-assignments-tab.component.html',
})
export class AssetAssignmentsTabComponent {
  // #region Fields

  readonly loading = input(false);
  readonly paged = input<PagedResult<AssetAssignmentDto> | null>(null);

  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();

  // #endregion
}
