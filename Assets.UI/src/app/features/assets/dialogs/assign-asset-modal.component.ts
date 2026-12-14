import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Loader2, LucideAngularModule } from 'lucide-angular';
import { AssignmentsApi } from '../../../core/api/assignments.api';
import { EmployeesApi } from '../../../core/api/employees.api';
import {
  ASSET_CONDITIONS,
  AssetCondition,
  AssetDetailDto,
  EmployeeLookupDto,
} from '../../../core/models';
import { ToastService } from '../../../core/services/toast.service';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import {
  SearchableSelectComponent,
  SelectOption,
} from '../../../shared/components/searchable-select/searchable-select.component';
import { localDateTimeInputToIso, toLocalDateTimeInputValue } from '../../../shared/utils/date.util';
import { extractApiError, getFieldError } from '../../../shared/utils/error.util';

@Component({
  selector: 'app-assign-asset-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent, SearchableSelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal
      [isOpen]="isOpen()"
      [title]="'Assign ' + asset().assetTag + ' · ' + asset().name"
      subtitle="Select an active employee to issue this asset"
      size="md"
      [dirty]="form.dirty"
      (close)="closed.emit()"
    >
      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4" novalidate>
        @if (formError()) {
          <div role="alert" class="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {{ formError() }}
          </div>
        }

        <div>
          <label for="assign-employee" class="block text-sm font-medium text-slate-700">
            Employee <span class="text-red-500">*</span>
          </label>
          <div class="mt-1.5">
            <app-searchable-select
              inputId="assign-employee"
              formControlName="employeeId"
              [options]="employeeOptions()"
              placeholder="Search employee by name, code, or department..."
              emptyText="No active employees found"
            />
          </div>
          @if (getError('employeeId'); as err) {
            <p class="mt-1 text-xs text-red-600">{{ err }}</p>
          }
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label for="assign-date" class="block text-sm font-medium text-slate-700">
              Assigned on <span class="text-red-500">*</span>
            </label>
            <input
              id="assign-date"
              type="datetime-local"
              formControlName="assignedOn"
              class="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            @if (getError('assignedOn'); as err) {
              <p class="mt-1 text-xs text-red-600">{{ err }}</p>
            }
          </div>

          <div>
            <label for="assign-condition" class="block text-sm font-medium text-slate-700">
              Condition at issue <span class="text-red-500">*</span>
            </label>
            <select
              id="assign-condition"
              formControlName="conditionAtIssue"
              class="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              @for (cond of conditions; track cond) {
                <option [value]="cond">{{ formatEnumLabel(cond) }}</option>
              }
            </select>
          </div>
        </div>

        <div>
          <label for="assign-remarks" class="block text-sm font-medium text-slate-700">Remarks</label>
          <textarea
            id="assign-remarks"
            rows="2"
            formControlName="remarks"
            placeholder="Optional issue remarks (e.g. includes charger and sleeve)"
            class="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          ></textarea>
          @if (getError('remarks'); as err) {
            <p class="mt-1 text-xs text-red-600">{{ err }}</p>
          }
        </div>

        <div class="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
          <button
            type="button"
            [disabled]="submitting()"
            (click)="closed.emit()"
            class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            [disabled]="submitting()"
            class="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60"
          >
            @if (submitting()) {
              <lucide-icon [img]="Loader2" class="h-4 w-4 animate-spin" />
            }
            Assign asset
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class AssignAssetModalComponent implements OnInit {
  // #region Fields

  protected readonly Loader2 = Loader2;
  protected readonly conditions = ASSET_CONDITIONS;

  private readonly fb = inject(FormBuilder);
  private readonly employeesApi = inject(EmployeesApi);
  private readonly assignmentsApi = inject(AssignmentsApi);
  private readonly toastService = inject(ToastService);

  readonly isOpen = input(false);
  readonly asset = input.required<AssetDetailDto>();

  readonly closed = output<void>();
  readonly assigned = output<void>();

  private readonly employees = signal<EmployeeLookupDto[]>([]);
  protected readonly submitting = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly serverErrors = signal<Record<string, string[]>>({});

  protected readonly employeeOptions = computed<SelectOption<number>[]>(() =>
    this.employees().map((e) => ({
      value: e.id,
      label: `${e.employeeCode} · ${e.fullName}`,
      secondary: `${e.department} · ${e.designation}`,
      searchText: `${e.employeeCode} ${e.fullName} ${e.department} ${e.email}`,
    })),
  );

  protected readonly form = this.fb.group({
    employeeId: [null as number | null, [Validators.required]],
    assignedOn: [toLocalDateTimeInputValue(), [Validators.required]],
    conditionAtIssue: ['Good' as AssetCondition, [Validators.required]],
    remarks: ['', [Validators.maxLength(1000)]],
  });

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        untracked(() => {
          this.formError.set(null);
          this.serverErrors.set({});
          this.form.reset({
            employeeId: null,
            assignedOn: toLocalDateTimeInputValue(),
            conditionAtIssue: this.asset().currentCondition,
            remarks: '',
          });
          this.form.markAsPristine();
        });
      }
    });
  }

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.employeesApi.getDropdown().subscribe({
      next: (list) => this.employees.set(list),
      error: (err: unknown) => {
        this.toastService.error(extractApiError(err, 'Failed to load employees dropdown.').message);
      },
    });
  }

  protected onSubmit(): void {
    this.formError.set(null);
    this.serverErrors.set({});

    const raw = this.form.getRawValue();
    if (raw.assignedOn) {
      const chosen = new Date(raw.assignedOn);
      if (chosen.getTime() > Date.now() + 60_000) {
        this.form.controls.assignedOn.setErrors({ future: true });
      } else if (this.form.controls.assignedOn.hasError('future')) {
        this.form.controls.assignedOn.setErrors(null);
      }
    }

    if (this.form.invalid || !raw.employeeId) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.assignmentsApi
      .assign({
        assetId: this.asset().id,
        employeeId: raw.employeeId,
        assignedOn: localDateTimeInputToIso(raw.assignedOn),
        conditionAtIssue: raw.conditionAtIssue ?? this.asset().currentCondition,
        remarks: raw.remarks?.trim() || null,
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.toastService.success('Asset assigned successfully.');
          this.assigned.emit();
        },
        error: (err: unknown) => {
          this.submitting.set(false);
          const parsed = extractApiError(err, 'Failed to assign asset.');
          this.serverErrors.set(parsed.fieldErrors);
          this.formError.set(parsed.message);
        },
      });
  }

  protected getError(field: 'employeeId' | 'assignedOn' | 'remarks'): string | null {
    const serverErr = getFieldError(this.serverErrors(), field);
    if (serverErr) {
      return serverErr;
    }
    const control = this.form.controls[field];
    if (!control.touched || control.valid) {
      return null;
    }
    if (control.hasError('required')) {
      return field === 'employeeId' ? 'Please select an employee.' : 'This field is required.';
    }
    if (control.hasError('future')) {
      return 'Assigned date cannot be in the future.';
    }
    if (control.hasError('maxlength')) {
      return 'Cannot exceed 1000 characters.';
    }
    return null;
  }

  protected formatEnumLabel(value: string): string {
    return value.replace(/([a-z])([A-Z])/g, '$1 $2');
  }

  // #endregion
}
