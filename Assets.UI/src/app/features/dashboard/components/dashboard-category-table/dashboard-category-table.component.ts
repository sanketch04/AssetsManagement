import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CategoryBreakdownItemDto } from '../../../../core/models';
import { MoneyPipe } from '../../../../shared/pipes/money.pipe';

@Component({
  selector: 'app-dashboard-category-table',
  standalone: true,
  imports: [RouterLink, MoneyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
  templateUrl: './dashboard-category-table.component.html',
})
export class DashboardCategoryTableComponent {
  // #region Fields

  readonly rows = input.required<CategoryBreakdownItemDto[]>();
  readonly showCost = input(true);

  // #endregion
}
