import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClientAssetSummaryDto } from '../../../../core/models';

@Component({
  selector: 'app-dashboard-client-table',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
  templateUrl: './dashboard-client-table.component.html',
})
export class DashboardClientTableComponent {
  // #region Fields

  readonly rows = input.required<ClientAssetSummaryDto[]>();

  // #endregion
}
