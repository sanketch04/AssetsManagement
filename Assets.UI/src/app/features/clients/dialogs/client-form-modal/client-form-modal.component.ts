import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  untracked,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Loader2, LucideAngularModule } from 'lucide-angular';
import { ClientDetailDto } from '../../../../core/models';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { getFieldError } from '../../../../shared/utils/error.util';
import { ClientsActions } from '../../state/clients.actions';
import {
  selectClientSaveError,
  selectClientSaveStatus,
  selectLastSavedClient,
} from '../../state/clients.selectors';

export interface ClientFormModel {
  id: number;
  code: string;
  name: string;
  contactPersonName: string;
  contactEmail: string;
  contactPhone: string;
  address: string | null;
  notes?: string | null;
  isActive: boolean;
}

@Component({
  selector: 'app-client-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './client-form-modal.component.html',
})
export class ClientFormModalComponent {
  // #region Fields

  protected readonly Loader2 = Loader2;

  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);

  readonly isOpen = input(false);
  readonly client = input<ClientFormModel | null>(null);

  readonly closed = output<void>();
  readonly saved = output<ClientDetailDto>();

  private readonly saveStatus = this.store.selectSignal(selectClientSaveStatus);
  private readonly saveError = this.store.selectSignal(selectClientSaveError);
  private readonly lastSavedClient = this.store.selectSignal(selectLastSavedClient);

  protected readonly submitting = computed(() => this.saveStatus() === 'pending');
  protected readonly serverErrors = computed(() => this.saveError()?.fieldErrors ?? {});
  protected readonly formError = computed(() => {
    const err = this.saveError();
    if (err && Object.keys(err.fieldErrors).length === 0) {
      return err.message;
    }
    return null;
  });

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
    contactPersonName: [
      '',
      [Validators.required, Validators.minLength(2), Validators.maxLength(150)],
    ],
    contactEmail: ['', [Validators.required, Validators.email, Validators.maxLength(200)]],
    contactPhone: ['', [Validators.required, Validators.maxLength(30)]],
    address: ['', [Validators.maxLength(500)]],
    notes: ['', [Validators.maxLength(1000)]],
    isActive: [true],
  });

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        const c = this.client();
        untracked(() => {
          this.store.dispatch(ClientsActions.resetSaveStatus());
          this.form.reset({
            name: c?.name ?? '',
            contactPersonName: c?.contactPersonName ?? '',
            contactEmail: c?.contactEmail ?? '',
            contactPhone: c?.contactPhone ?? '',
            address: c?.address ?? '',
            notes: c?.notes ?? '',
            isActive: c?.isActive ?? true,
          });
          this.form.markAsPristine();
        });
      }
    });

    effect(() => {
      const saved = this.lastSavedClient();
      if (this.saveStatus() === 'succeeded' && saved && untracked(() => this.isOpen())) {
        untracked(() => {
          this.store.dispatch(ClientsActions.resetSaveStatus());
          this.saved.emit(saved);
        });
      }
    });
  }

  // #endregion

  // #region Public Methods

  protected onSubmit(): void {
    if (this.submitting()) {
      return;
    }

    this.store.dispatch(ClientsActions.resetSaveStatus());

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const editing = this.client();

    if (editing) {
      this.store.dispatch(
        ClientsActions.updateClient({
          id: editing.id,
          request: {
            name: raw.name.trim(),
            contactPersonName: raw.contactPersonName.trim(),
            contactEmail: raw.contactEmail.trim().toLowerCase(),
            contactPhone: raw.contactPhone.trim(),
            address: raw.address.trim() || null,
            notes: raw.notes.trim() || null,
            isActive: raw.isActive,
          },
        }),
      );
      return;
    }

    this.store.dispatch(
      ClientsActions.createClient({
        request: {
          name: raw.name.trim(),
          contactPersonName: raw.contactPersonName.trim(),
          contactEmail: raw.contactEmail.trim().toLowerCase(),
          contactPhone: raw.contactPhone.trim(),
          address: raw.address.trim() || null,
          notes: raw.notes.trim() || null,
        },
      }),
    );
  }

  protected getError(
    field: 'name' | 'contactPersonName' | 'contactEmail' | 'contactPhone' | 'address' | 'notes',
  ): string | null {
    const serverErr = getFieldError(this.serverErrors(), field);
    if (serverErr) {
      return serverErr;
    }

    const control = this.form.controls[field];
    if (!control.touched || control.valid) {
      return null;
    }
    if (control.hasError('required')) {
      return 'This field is required.';
    }
    if (control.hasError('email')) {
      return 'Enter a valid email address.';
    }
    if (control.hasError('minlength')) {
      return 'Must be at least 2 characters.';
    }
    if (control.hasError('maxlength')) {
      return 'Value exceeds maximum length.';
    }
    return null;
  }

  // #endregion
}
