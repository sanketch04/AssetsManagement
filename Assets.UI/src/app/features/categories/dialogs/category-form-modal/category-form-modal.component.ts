import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ArrowDown, ArrowUp, Loader2, LucideAngularModule, Plus, Trash2 } from 'lucide-angular';
import {
  CategoryDto,
  CategoryFieldDefinitionDto,
  CategoryFieldType,
} from '../../../../core/models';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { getFieldError } from '../../../../shared/utils/error.util';
import { CategoriesActions } from '../../state/categories.actions';
import {
  selectCategorySaveError,
  selectCategorySaveStatus,
  selectLastSavedCategory,
} from '../../state/categories.selectors';
import { FIELD_TYPES } from './category-form-modal.config';
import { labelToCamelCaseKey } from './category-form-modal.util';

@Component({
  selector: 'app-category-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './category-form-modal.component.html',
})
export class CategoryFormModalComponent {
  // #region Fields

  protected readonly Plus = Plus;
  protected readonly Trash2 = Trash2;
  protected readonly ArrowUp = ArrowUp;
  protected readonly ArrowDown = ArrowDown;
  protected readonly Loader2 = Loader2;
  protected readonly fieldTypes = FIELD_TYPES;

  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);

  readonly isOpen = input(false);
  readonly category = input<CategoryDto | null>(null);

  readonly closed = output<void>();
  readonly saved = output<CategoryDto>();

  private readonly saveStatus = this.store.selectSignal(selectCategorySaveStatus);
  private readonly saveError = this.store.selectSignal(selectCategorySaveError);
  private readonly lastSavedCategory = this.store.selectSignal(selectLastSavedCategory);
  private readonly clientError = signal<string | null>(null);

  protected readonly submitting = computed(() => this.saveStatus() === 'pending');
  protected readonly serverErrors = computed(() => this.saveError()?.fieldErrors ?? {});
  protected readonly templateError = computed(() => {
    const localErr = this.clientError();
    if (localErr) {
      return localErr;
    }
    const err = this.saveError();
    if (err && Object.keys(err.fieldErrors).length === 0) {
      return err.message;
    }
    return null;
  });

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
    code: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(20)]],
    description: [''],
    requiresSerialNumber: [true],
    isActive: [true],
    fields: this.fb.array<FormGroup>([]),
  });

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        untracked(() => {
          this.store.dispatch(CategoriesActions.resetSaveStatus());
          this.resetForm(this.category());
        });
      }
    });

    effect(() => {
      const saved = this.lastSavedCategory();
      if (this.saveStatus() === 'succeeded' && saved && untracked(() => this.isOpen())) {
        untracked(() => {
          this.store.dispatch(CategoriesActions.resetSaveStatus());
          this.saved.emit(saved);
        });
      }
    });
  }

  // #endregion

  // #region Public Methods

  protected get fieldsArray(): FormArray<FormGroup> {
    return this.form.controls.fields;
  }

  protected fieldGroups(): FormGroup[] {
    return this.fieldsArray.controls;
  }

  protected addFieldRow(field?: CategoryFieldDefinitionDto): void {
    this.fieldsArray.push(
      this.fb.nonNullable.group({
        key: [field?.key ?? '', [Validators.required]],
        label: [field?.label ?? '', [Validators.required]],
        type: [field?.type ?? ('text' as CategoryFieldType)],
        required: [field?.required ?? false],
        optionsText: [field?.options?.join(', ') ?? ''],
      }),
    );
    this.form.markAsDirty();
  }

  protected removeFieldRow(index: number): void {
    this.fieldsArray.removeAt(index);
    this.form.markAsDirty();
  }

  protected moveField(index: number, direction: -1 | 1): void {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= this.fieldsArray.length) {
      return;
    }
    const control = this.fieldsArray.at(index);
    this.fieldsArray.removeAt(index);
    this.fieldsArray.insert(targetIndex, control);
    this.form.markAsDirty();
  }

  protected suggestKeyFromLabel(index: number): void {
    const group = this.fieldsArray.at(index);
    const currentKey = String(group.controls['key'].value ?? '').trim();
    const label = String(group.controls['label'].value ?? '').trim();
    if (currentKey || !label) {
      return;
    }

    group.controls['key'].setValue(labelToCamelCaseKey(label));
  }

  protected onSubmit(): void {
    this.clientError.set(null);
    this.store.dispatch(CategoriesActions.resetSaveStatus());

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const parsedFields = this.buildAndValidateFields();
    if (!parsedFields) {
      return;
    }

    const raw = this.form.getRawValue();
    const fieldTemplateJson = JSON.stringify(parsedFields);
    const existing = this.category();

    if (existing) {
      this.store.dispatch(
        CategoriesActions.updateCategory({
          id: existing.id,
          request: {
            name: raw.name.trim(),
            code: raw.code.trim().toUpperCase(),
            description: raw.description.trim() || null,
            requiresSerialNumber: raw.requiresSerialNumber,
            fieldTemplateJson,
            isActive: raw.isActive,
          },
        }),
      );
    } else {
      this.store.dispatch(
        CategoriesActions.createCategory({
          request: {
            name: raw.name.trim(),
            code: raw.code.trim().toUpperCase(),
            description: raw.description.trim() || null,
            requiresSerialNumber: raw.requiresSerialNumber,
            fieldTemplateJson,
          },
        }),
      );
    }
  }

  protected getError(field: 'name' | 'code' | 'description'): string | null {
    const serverErr = getFieldError(this.serverErrors(), field);
    if (serverErr) {
      return serverErr;
    }
    const control = this.form.controls[field];
    if (!control.touched || control.valid) {
      return null;
    }
    if (control.hasError('required')) {
      return `${field === 'name' ? 'Name' : 'Code'} is required.`;
    }
    if (control.hasError('minlength')) {
      return 'Must be at least 2 characters.';
    }
    if (control.hasError('maxlength')) {
      return field === 'code' ? 'Code cannot exceed 20 characters.' : 'Too long.';
    }
    return null;
  }

  // #endregion

  // #region Private Methods

  private resetForm(category: CategoryDto | null): void {
    this.clientError.set(null);
    this.fieldsArray.clear();

    this.form.reset({
      name: category?.name ?? '',
      code: category?.code ?? '',
      description: category?.description ?? '',
      requiresSerialNumber: category?.requiresSerialNumber ?? true,
      isActive: category?.isActive ?? true,
    });

    if (category?.fields?.length) {
      for (const field of category.fields) {
        this.addFieldRow(field);
      }
    }

    this.form.markAsPristine();
  }

  private buildAndValidateFields(): CategoryFieldDefinitionDto[] | null {
    const seen = new Set<string>();
    const result: CategoryFieldDefinitionDto[] = [];

    for (let i = 0; i < this.fieldsArray.length; i++) {
      const row = this.fieldsArray.at(i).getRawValue() as {
        key: string;
        label: string;
        type: CategoryFieldType;
        required: boolean;
        optionsText: string;
      };

      const key = row.key.trim();
      const label = row.label.trim();
      if (!key || !label) {
        this.clientError.set(`Row ${i + 1}: both key and label are required.`);
        return null;
      }

      const lowerKey = key.toLowerCase();
      if (seen.has(lowerKey)) {
        this.clientError.set(`Duplicate field key "${key}". Keys must be unique.`);
        return null;
      }
      seen.add(lowerKey);

      let options: string[] | undefined;
      if (row.type === 'select') {
        options = row.optionsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        if (options.length === 0) {
          this.clientError.set(`Row ${i + 1} (${label}): select fields require at least one option.`);
          return null;
        }
      }

      result.push({
        key,
        label,
        type: row.type,
        required: Boolean(row.required),
        ...(options ? { options } : {}),
      });
    }

    return result;
  }

  // #endregion
}
