import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ArrowDown, ArrowUp, Loader2, LucideAngularModule, Plus, Trash2 } from 'lucide-angular';
import { CategoriesApi } from '../../../core/api/categories.api';
import {
  CategoryDto,
  CategoryFieldDefinitionDto,
  CategoryFieldType,
} from '../../../core/models';
import { ToastService } from '../../../core/services/toast.service';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { extractApiError, getFieldError } from '../../../shared/utils/error.util';

const FIELD_TYPES: readonly { value: CategoryFieldType; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'boolean', label: 'Boolean (Yes/No)' },
  { value: 'date', label: 'Date' },
  { value: 'select', label: 'Select (Options)' },
];

@Component({
  selector: 'app-category-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal
      [isOpen]="isOpen()"
      [title]="category() ? 'Edit category' : 'New category'"
      [subtitle]="category() ? 'Update category details and specification template' : 'Define a category and its specification fields'"
      size="lg"
      [dirty]="form.dirty"
      (close)="closed.emit()"
    >
      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-5" novalidate>
        @if (templateError()) {
          <div role="alert" class="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {{ templateError() }}
          </div>
        }

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label for="cat-name" class="block text-sm font-medium text-slate-700">
              Name <span class="text-red-500">*</span>
            </label>
            <input
              id="cat-name"
              type="text"
              formControlName="name"
              placeholder="e.g. Laptops"
              class="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            @if (getError('name'); as err) {
              <p class="mt-1 text-xs text-red-600">{{ err }}</p>
            }
          </div>

          <div>
            <label for="cat-code" class="block text-sm font-medium text-slate-700">
              Code <span class="text-red-500">*</span>
            </label>
            <input
              id="cat-code"
              type="text"
              formControlName="code"
              placeholder="e.g. LPT"
              class="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            @if (getError('code'); as err) {
              <p class="mt-1 text-xs text-red-600">{{ err }}</p>
            }
          </div>
        </div>

        <div>
          <label for="cat-description" class="block text-sm font-medium text-slate-700">
            Description
          </label>
          <textarea
            id="cat-description"
            rows="2"
            formControlName="description"
            placeholder="Optional description"
            class="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          ></textarea>
          @if (getError('description'); as err) {
            <p class="mt-1 text-xs text-red-600">{{ err }}</p>
          }
        </div>

        <div class="flex flex-wrap items-center gap-6">
          <label class="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              formControlName="requiresSerialNumber"
              class="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Requires serial number
          </label>

          @if (category()) {
            <label class="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                formControlName="isActive"
                class="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Active
            </label>
          }
        </div>

        <!-- Field template builder -->
        <div class="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-semibold text-slate-900">Specification field template</h3>
              <p class="text-xs text-slate-500">Define custom specification fields for assets in this category.</p>
            </div>
            <button
              type="button"
              (click)="addFieldRow()"
              class="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <lucide-icon [img]="Plus" class="h-3.5 w-3.5" />
              Add field
            </button>
          </div>

          @if (fieldsArray.length === 0) {
            <p class="mt-4 text-center text-xs text-slate-500">
              No specification fields yet. Click "Add field" to define attributes like RAM, Storage, or Screen Size.
            </p>
          } @else {
            <div formArrayName="fields" class="mt-4 space-y-3">
              @for (group of fieldGroups(); track $index; let i = $index) {
                <div [formGroupName]="i" class="rounded-lg border border-slate-200 bg-white p-3">
                  <div class="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                    <div class="sm:col-span-4">
                      <label [for]="'field-label-' + i" class="block text-xs font-medium text-slate-600">
                        Label *
                      </label>
                      <input
                        [id]="'field-label-' + i"
                        type="text"
                        formControlName="label"
                        (blur)="suggestKeyFromLabel(i)"
                        placeholder="e.g. RAM Size"
                        class="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>

                    <div class="sm:col-span-3">
                      <label [for]="'field-key-' + i" class="block text-xs font-medium text-slate-600">
                        Key (camelCase) *
                      </label>
                      <input
                        [id]="'field-key-' + i"
                        type="text"
                        formControlName="key"
                        placeholder="e.g. ramSize"
                        class="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>

                    <div class="sm:col-span-3">
                      <label [for]="'field-type-' + i" class="block text-xs font-medium text-slate-600">
                        Type
                      </label>
                      <select
                        [id]="'field-type-' + i"
                        formControlName="type"
                        class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      >
                        @for (t of fieldTypes; track t.value) {
                          <option [value]="t.value">{{ t.label }}</option>
                        }
                      </select>
                    </div>

                    <div class="flex items-center justify-between gap-1 sm:col-span-2 sm:justify-end">
                      <button
                        type="button"
                        [disabled]="i === 0"
                        (click)="moveField(i, -1)"
                        aria-label="Move field up"
                        class="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                      >
                        <lucide-icon [img]="ArrowUp" class="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        [disabled]="i === fieldsArray.length - 1"
                        (click)="moveField(i, 1)"
                        aria-label="Move field down"
                        class="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                      >
                        <lucide-icon [img]="ArrowDown" class="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        (click)="removeFieldRow(i)"
                        aria-label="Remove field"
                        class="rounded p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <lucide-icon [img]="Trash2" class="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div class="mt-2.5 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <label class="inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-600 shrink-0">
                      <input
                        type="checkbox"
                        formControlName="required"
                        class="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      Required
                    </label>

                    @if (group.controls['type'].value === 'select') {
                      <div class="flex-1">
                        <input
                          type="text"
                          formControlName="optionsText"
                          placeholder="Comma-separated options, e.g. 8GB, 16GB, 32GB"
                          class="w-full rounded-lg border border-slate-300 px-2.5 py-1 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                      </div>
                    }
                  </div>
                </div>
              }
            </div>
          }
        </div>

        <div class="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
          <button
            type="button"
            [disabled]="submitting()"
            (click)="closed.emit()"
            class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
            {{ category() ? 'Save changes' : 'Create category' }}
          </button>
        </div>
      </form>
    </app-modal>
  `,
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
  private readonly categoriesApi = inject(CategoriesApi);
  private readonly toastService = inject(ToastService);

  readonly isOpen = input(false);
  readonly category = input<CategoryDto | null>(null);

  readonly closed = output<void>();
  readonly saved = output<CategoryDto>();

  protected readonly submitting = signal(false);
  protected readonly templateError = signal<string | null>(null);
  protected readonly serverErrors = signal<Record<string, string[]>>({});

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
        this.resetForm(this.category());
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

    const words = label.replace(/[^a-zA-Z0-9\s]/g, ' ').trim().split(/\s+/);
    const camel = words
      .map((w, idx) =>
        idx === 0
          ? w.toLowerCase()
          : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(),
      )
      .join('');
    group.controls['key'].setValue(camel);
  }

  protected onSubmit(): void {
    this.templateError.set(null);
    this.serverErrors.set({});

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

    this.submitting.set(true);

    const request$ = existing
      ? this.categoriesApi.update(existing.id, {
          name: raw.name.trim(),
          code: raw.code.trim().toUpperCase(),
          description: raw.description.trim() || null,
          requiresSerialNumber: raw.requiresSerialNumber,
          fieldTemplateJson,
          isActive: raw.isActive,
        })
      : this.categoriesApi.create({
          name: raw.name.trim(),
          code: raw.code.trim().toUpperCase(),
          description: raw.description.trim() || null,
          requiresSerialNumber: raw.requiresSerialNumber,
          fieldTemplateJson,
        });

    request$.subscribe({
      next: (saved) => {
        this.submitting.set(false);
        this.toastService.success(
          existing ? 'Category updated successfully.' : 'Category created successfully.',
        );
        this.saved.emit(saved);
      },
      error: (err: unknown) => {
        this.submitting.set(false);
        const parsed = extractApiError(err, 'Failed to save category.');
        this.serverErrors.set(parsed.fieldErrors);
        if (Object.keys(parsed.fieldErrors).length === 0) {
          this.templateError.set(parsed.message);
        }
      },
    });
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
    this.templateError.set(null);
    this.serverErrors.set({});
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
        this.templateError.set(`Row ${i + 1}: both key and label are required.`);
        return null;
      }

      const lowerKey = key.toLowerCase();
      if (seen.has(lowerKey)) {
        this.templateError.set(`Duplicate field key "${key}". Keys must be unique.`);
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
          this.templateError.set(`Row ${i + 1} (${label}): select fields require at least one option.`);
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
