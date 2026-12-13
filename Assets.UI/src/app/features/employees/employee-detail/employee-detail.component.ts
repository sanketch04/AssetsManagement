import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Pencil } from 'lucide-angular';
import { EmployeesApi } from '../../../core/api/employees.api';
import { EmployeeAssetOverviewDto } from '../../../core/models';
import { ConditionBadgeComponent } from '../../../shared/components/condition-badge/condition-badge.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { LocalDateTimePipe } from '../../../shared/pipes/local-date-time.pipe';
import { MoneyPipe } from '../../../shared/pipes/money.pipe';
import { extractApiError } from '../../../shared/utils/error.util';
import { EmployeeFormModalComponent } from '../employee-form-modal/employee-form-modal.component';

@Component({
  selector: 'app-employee-detail',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    PageHeaderComponent,
    SkeletonComponent,
    ConditionBadgeComponent,
    MoneyPipe,
    LocalDateTimePipe,
    EmployeeFormModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './employee-detail.component.html',
})
export class EmployeeDetailComponent implements OnInit {
  // #region Fields

  protected readonly Pencil = Pencil;

  private readonly employeesApi = inject(EmployeesApi);

  readonly id = input.required<string>();

  protected readonly overview = signal<EmployeeAssetOverviewDto | null>(null);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly editModalOpen = signal(false);

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.loadOverview();
  }

  protected onEdited(): void {
    this.editModalOpen.set(false);
    this.loadOverview();
  }

  // #endregion

  // #region Private Methods

  private loadOverview(): void {
    const employeeId = Number(this.id());
    if (!Number.isFinite(employeeId) || employeeId <= 0) {
      this.loading.set(false);
      this.errorMessage.set('Invalid employee ID.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.employeesApi.getAssets(employeeId).subscribe({
      next: (data) => {
        this.overview.set(data);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(extractApiError(err, 'Failed to load employee details.').message);
      },
    });
  }

  // #endregion
}
