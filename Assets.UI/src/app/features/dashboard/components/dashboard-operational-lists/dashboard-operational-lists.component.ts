import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Building2, LucideAngularModule, ShieldAlert } from 'lucide-angular';
import { DashboardSummaryDto } from '../../../../core/models';
import { ConditionBadgeComponent } from '../../../../shared/components/condition-badge/condition-badge.component';
import { LocalDateTimePipe } from '../../../../shared/pipes/local-date-time.pipe';
import { LocalDatePipe } from '../../../../shared/pipes/local-date.pipe';

@Component({
  selector: 'app-dashboard-operational-lists',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    ConditionBadgeComponent,
    LocalDatePipe,
    LocalDateTimePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
  templateUrl: './dashboard-operational-lists.component.html',
})
export class DashboardOperationalListsComponent {
  // #region Fields

  protected readonly ShieldAlert = ShieldAlert;
  protected readonly Building2 = Building2;

  readonly summary = input.required<DashboardSummaryDto>();

  // #endregion

  // #region Public Methods

  protected departmentBarPercent(count: number): number {
    const depts = this.summary().topDepartments ?? [];
    const max = Math.max(...depts.map((d) => d.assetsInUseCount), 1);
    return Math.round((count / max) * 100);
  }

  // #endregion
}
