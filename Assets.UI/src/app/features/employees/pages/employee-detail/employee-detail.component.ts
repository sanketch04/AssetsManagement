import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { LucideAngularModule, Pencil } from 'lucide-angular';
import { ConditionBadgeComponent } from '../../../../shared/components/condition-badge/condition-badge.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { LocalDateTimePipe } from '../../../../shared/pipes/local-date-time.pipe';
import { MoneyPipe } from '../../../../shared/pipes/money.pipe';
import { EmployeeFormModalComponent } from '../../dialogs/employee-form-modal/employee-form-modal.component';
import { EmployeesActions } from '../../state/employees.actions';
import {
  selectEmployeeOverview,
  selectEmployeeOverviewError,
  selectEmployeeOverviewLoading,
} from '../../state/employees.selectors';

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

  private readonly store = inject(Store);

  readonly id = input.required<string>();

  protected readonly overview = this.store.selectSignal(selectEmployeeOverview);
  protected readonly loading = this.store.selectSignal(selectEmployeeOverviewLoading);
  private readonly storeError = this.store.selectSignal(selectEmployeeOverviewError);
  private readonly invalidIdError = signal<string | null>(null);
  protected readonly errorMessage = computed(() => this.invalidIdError() ?? this.storeError());
  protected readonly editModalOpen = signal(false);

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.store.dispatch(EmployeesActions.clearOverview());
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
      this.invalidIdError.set('Invalid employee ID.');
      return;
    }

    this.invalidIdError.set(null);
    this.store.dispatch(EmployeesActions.loadOverview({ employeeId }));
  }

  // #endregion
}
