import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Loader2, LucideAngularModule } from 'lucide-angular';
import { environment } from '../../../../environments/environment';
import { AssetsApi } from '../../../core/api/assets.api';
import { CategoriesApi } from '../../../core/api/categories.api';
import { HasUnsavedChanges } from '../../../core/guards/unsaved-changes.guard';
import {
  ASSET_CONDITIONS,
  AssetCondition,
  AssetDetailDto,
  CategoryDto,
  CategoryFieldDefinitionDto,
} from '../../../core/models';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { ImageUploadComponent } from '../../../shared/components/image-upload/image-upload.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { dateInputToIso, toDateInputValue } from '../../../shared/utils/date.util';
import { extractApiError, getFieldError } from '../../../shared/utils/error.util';

@Component({
  selector: 'app-asset-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    LucideAngularModule,
    PageHeaderComponent,
    SkeletonComponent,
    ImageUploadComponent,
    ConfirmDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './asset-form.component.html',
})
export class AssetFormComponent implements OnInit, HasUnsavedChanges {
  // #region Fields

  protected readonly Loader2 = Loader2;
  protected readonly conditions = ASSET_CONDITIONS;

  private readonly fb = inject(FormBuilder);
  private readonly assetsApi = inject(AssetsApi);
  private readonly categoriesApi = inject(CategoriesApi);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  readonly id = input<string | undefined>(undefined);

  private readonly imageUpload = viewChild<ImageUploadComponent>('imageUpload');

  protected readonly categories = signal<CategoryDto[]>([]);
  protected readonly loadedAsset = signal<AssetDetailDto | null>(null);
  protected readonly loading = signal(true);
  protected readonly submitting = signal(false);
  protected readonly imageBusy = signal(false);
  protected readonly removeImageConfirmOpen = signal(false);
  protected readonly pendingImageFile = signal<File | null>(null);
  protected readonly formError = signal<string | null>(null);
  protected readonly serverErrors = signal<Record<string, string[]>>({});
  protected readonly selectedCategoryId = signal<number | null>(null);

  private savedSuccessfully = false;

  protected readonly assetId = computed(() => {
    const raw = this.id();
    const num = raw ? Number(raw) : NaN;
    return Number.isFinite(num) && num > 0 ? num : null;
  });

  protected readonly isEditMode = computed(() => this.assetId() !== null);

  protected readonly selectedCategory = computed(() => {
    const catId = this.selectedCategoryId();
    if (!catId) {
      return null;
    }
    return this.categories().find((c) => c.id === catId) ?? null;
  });

  protected readonly existingImageUrl = computed(() => {
    const path = this.loadedAsset()?.imagePath;
    return path ? `${environment.apiBaseUrl}${path}` : null;
  });

  protected readonly form = this.fb.nonNullable.group({
    categoryId: ['', [Validators.required]],
    serialNumber: ['', [Validators.maxLength(100)]],
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
    brand: ['', [Validators.required, Validators.maxLength(100)]],
    model: ['', [Validators.required, Validators.maxLength(100)]],
    purchaseDate: [toDateInputValue(new Date()), [Validators.required]],
    cost: [0, [Validators.required, Validators.min(0.01), Validators.max(10_000_000)]],
    warrantyExpiryDate: [''],
    location: ['', [Validators.required, Validators.maxLength(150)]],
    currentCondition: ['New' as AssetCondition, [Validators.required]],
    notes: ['', [Validators.maxLength(1000)]],
    specs: this.fb.group<Record<string, FormControl<unknown>>>({}),
  });

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.loadInitialData();
  }

  hasUnsavedChanges(): boolean {
    return this.form.dirty && !this.savedSuccessfully;
  }

  protected onCategorySelectChange(): void {
    const val = Number(this.form.controls.categoryId.value);
    const catId = Number.isFinite(val) && val > 0 ? val : null;
    this.selectedCategoryId.set(catId);
    this.updateSerialRequirement();
    this.rebuildSpecsGroup(this.selectedCategory()?.fields ?? [], {});
  }

  protected onImageSelected(file: File): void {
    const editId = this.assetId();
    if (!editId) {
      this.pendingImageFile.set(file);
      return;
    }

    this.imageBusy.set(true);
    this.assetsApi.uploadImage(editId, file).subscribe({
      next: (updated) => {
        this.imageBusy.set(false);
        this.loadedAsset.set(updated);
        this.imageUpload()?.clearLocalPreview();
        this.toastService.success('Asset image updated.');
      },
      error: (err: unknown) => {
        this.imageBusy.set(false);
        this.imageUpload()?.clearLocalPreview();
        this.toastService.error(extractApiError(err, 'Failed to upload image.').message);
      },
    });
  }

  protected onImageRemoveRequested(): void {
    if (!this.isEditMode()) {
      this.pendingImageFile.set(null);
      return;
    }
    this.removeImageConfirmOpen.set(true);
  }

  protected confirmRemoveImage(): void {
    const editId = this.assetId();
    if (!editId) {
      return;
    }

    this.imageBusy.set(true);
    this.assetsApi.removeImage(editId).subscribe({
      next: (updated) => {
        this.imageBusy.set(false);
        this.removeImageConfirmOpen.set(false);
        this.loadedAsset.set(updated);
        this.toastService.success('Asset image removed.');
      },
      error: (err: unknown) => {
        this.imageBusy.set(false);
        this.removeImageConfirmOpen.set(false);
        this.toastService.error(extractApiError(err, 'Failed to remove image.').message);
      },
    });
  }

  protected onSubmit(): void {
    this.formError.set(null);
    this.serverErrors.set({});

    const raw = this.form.getRawValue();
    if (raw.warrantyExpiryDate && raw.purchaseDate && raw.warrantyExpiryDate < raw.purchaseDate) {
      this.form.controls.warrantyExpiryDate.setErrors({ beforePurchase: true });
    } else if (this.form.controls.warrantyExpiryDate.hasError('beforePurchase')) {
      this.form.controls.warrantyExpiryDate.setErrors(null);
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const specsJson = this.buildSpecsJson();
    const purchaseDateIso = dateInputToIso(raw.purchaseDate);
    if (!purchaseDateIso) {
      this.formError.set('Valid purchase date is required.');
      return;
    }
    const warrantyIso = raw.warrantyExpiryDate ? dateInputToIso(raw.warrantyExpiryDate) : null;

    this.submitting.set(true);
    const existing = this.loadedAsset();

    if (existing) {
      this.assetsApi
        .update(existing.id, {
          categoryId: existing.categoryId,
          serialNumber: raw.serialNumber.trim() || null,
          name: raw.name.trim(),
          brand: raw.brand.trim(),
          model: raw.model.trim(),
          purchaseDate: purchaseDateIso,
          cost: Number(raw.cost),
          warrantyExpiryDate: warrantyIso,
          location: raw.location.trim(),
          currentCondition: raw.currentCondition,
          specsJson,
          notes: raw.notes.trim() || null,
          rowVersion: existing.rowVersion,
        })
        .subscribe({
          next: (updated) => {
            this.submitting.set(false);
            this.savedSuccessfully = true;
            this.toastService.success('Asset updated successfully.');
            void this.router.navigate(['/assets', updated.id]);
          },
          error: (err: unknown) => {
            this.submitting.set(false);
            this.handleSubmitError(err, 'Failed to update asset.');
          },
        });
      return;
    }

    this.assetsApi
      .create({
        categoryId: Number(raw.categoryId),
        serialNumber: raw.serialNumber.trim() || null,
        name: raw.name.trim(),
        brand: raw.brand.trim(),
        model: raw.model.trim(),
        purchaseDate: purchaseDateIso,
        cost: Number(raw.cost),
        warrantyExpiryDate: warrantyIso,
        location: raw.location.trim(),
        currentCondition: raw.currentCondition,
        specsJson,
        notes: raw.notes.trim() || null,
      })
      .subscribe({
        next: (created) => {
          const pendingFile = this.pendingImageFile();
          if (!pendingFile) {
            this.submitting.set(false);
            this.savedSuccessfully = true;
            this.toastService.success(`Asset ${created.assetTag} created.`);
            void this.router.navigate(['/assets', created.id]);
            return;
          }

          this.assetsApi.uploadImage(created.id, pendingFile).subscribe({
            next: () => {
              this.submitting.set(false);
              this.savedSuccessfully = true;
              this.toastService.success(`Asset ${created.assetTag} created with image.`);
              void this.router.navigate(['/assets', created.id]);
            },
            error: () => {
              this.submitting.set(false);
              this.savedSuccessfully = true;
              this.toastService.warning(
                `Asset ${created.assetTag} created, but the image upload failed.`,
              );
              void this.router.navigate(['/assets', created.id]);
            },
          });
        },
        error: (err: unknown) => {
          this.submitting.set(false);
          this.handleSubmitError(err, 'Failed to create asset.');
        },
      });
  }

  protected getError(
    field:
      | 'categoryId'
      | 'serialNumber'
      | 'name'
      | 'brand'
      | 'model'
      | 'purchaseDate'
      | 'cost'
      | 'warrantyExpiryDate'
      | 'location'
      | 'notes',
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
    if (control.hasError('min')) {
      return 'Cost must be greater than 0.';
    }
    if (control.hasError('beforePurchase')) {
      return 'Warranty expiry date cannot be before purchase date.';
    }
    if (control.hasError('minlength')) {
      return 'Must be at least 2 characters.';
    }
    if (control.hasError('maxlength') || control.hasError('max')) {
      return 'Value exceeds allowed limit.';
    }
    return null;
  }

  protected getSpecError(key: string, label: string): string | null {
    const control = this.form.controls.specs.get(key);
    if (!control || !control.touched || control.valid) {
      return null;
    }
    if (control.hasError('required')) {
      return `${label} is required.`;
    }
    return 'Invalid value.';
  }

  protected formatEnumLabel(value: string): string {
    return value.replace(/([a-z])([A-Z])/g, '$1 $2');
  }

  // #endregion

  // #region Private Methods

  private loadInitialData(): void {
    this.loading.set(true);
    this.categoriesApi
      .getPaged({ page: 1, pageSize: 100, isActive: true, sortBy: 'name', sortDirection: 'asc' })
      .subscribe({
        next: (catPage) => {
          this.categories.set(catPage.items);
          const editId = this.assetId();
          if (editId) {
            this.loadAssetForEdit(editId, catPage.items);
          } else {
            this.loading.set(false);
          }
        },
        error: (err: unknown) => {
          this.loading.set(false);
          this.toastService.error(extractApiError(err, 'Failed to load categories.').message);
        },
      });
  }

  private loadAssetForEdit(id: number, activeCategories: CategoryDto[]): void {
    this.assetsApi.getById(id).subscribe({
      next: (asset) => {
        if (asset.status === 'Retired') {
          this.toastService.warning('Retired assets cannot be edited.');
          void this.router.navigate(['/assets', asset.id]);
          return;
        }

        const existsInActive = activeCategories.some((c) => c.id === asset.categoryId);
        if (existsInActive) {
          this.populateEditForm(asset);
          this.loading.set(false);
          return;
        }

        // Load inactive category so its template fields still render in edit mode.
        this.categoriesApi.getById(asset.categoryId).subscribe({
          next: (cat) => {
            this.categories.update((list) => [...list, cat]);
            this.populateEditForm(asset);
            this.loading.set(false);
          },
          error: () => {
            this.populateEditForm(asset);
            this.loading.set(false);
          },
        });
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.toastService.error(extractApiError(err, 'Failed to load asset.').message);
        void this.router.navigate(['/assets']);
      },
    });
  }

  private populateEditForm(asset: AssetDetailDto): void {
    this.loadedAsset.set(asset);
    this.selectedCategoryId.set(asset.categoryId);

    this.form.patchValue({
      categoryId: String(asset.categoryId),
      serialNumber: asset.serialNumber ?? '',
      name: asset.name,
      brand: asset.brand,
      model: asset.model,
      purchaseDate: toDateInputValue(asset.purchaseDate),
      cost: asset.cost,
      warrantyExpiryDate: toDateInputValue(asset.warrantyExpiryDate),
      location: asset.location,
      currentCondition: asset.currentCondition,
      notes: asset.notes ?? '',
    });

    this.form.controls.categoryId.disable();
    this.updateSerialRequirement();
    this.rebuildSpecsGroup(this.selectedCategory()?.fields ?? [], asset.specs ?? {});
    this.form.markAsPristine();
  }

  private updateSerialRequirement(): void {
    const required = Boolean(this.selectedCategory()?.requiresSerialNumber);
    const control = this.form.controls.serialNumber;
    control.setValidators(
      required ? [Validators.required, Validators.maxLength(100)] : [Validators.maxLength(100)],
    );
    control.updateValueAndValidity({ emitEvent: false });
  }

  private rebuildSpecsGroup(
    fields: CategoryFieldDefinitionDto[],
    values: Record<string, string | number | boolean | null>,
  ): void {
    const group: Record<string, FormControl<unknown>> = {};

    for (const field of fields) {
      const existingVal = this.findSpecValue(values, field.key);
      let initial: unknown = existingVal ?? (field.type === 'boolean' ? false : '');
      if (field.type === 'date' && typeof initial === 'string' && initial) {
        initial = initial.slice(0, 10);
      }

      const validators = field.required && field.type !== 'boolean' ? [Validators.required] : [];
      group[field.key] = new FormControl(initial, validators);
    }

    this.form.setControl('specs', new FormGroup(group));
  }

  private findSpecValue(
    values: Record<string, string | number | boolean | null>,
    key: string,
  ): string | number | boolean | null | undefined {
    const lower = key.toLowerCase();
    for (const [k, v] of Object.entries(values)) {
      if (k.toLowerCase() === lower) {
        return v;
      }
    }
    return undefined;
  }

  private buildSpecsJson(): string {
    const fields = this.selectedCategory()?.fields ?? [];
    const specsValues = this.form.controls.specs.getRawValue();
    const payload: Record<string, string | number | boolean> = {};

    for (const field of fields) {
      const rawVal = specsValues[field.key];
      if (field.type === 'boolean') {
        payload[field.key] = Boolean(rawVal);
        continue;
      }

      if (rawVal === null || rawVal === undefined || String(rawVal).trim() === '') {
        continue;
      }

      if (field.type === 'number') {
        payload[field.key] = Number(rawVal);
      } else {
        payload[field.key] = String(rawVal).trim();
      }
    }

    return JSON.stringify(payload);
  }

  private handleSubmitError(err: unknown, fallback: string): void {
    const parsed = extractApiError(err, fallback);
    this.serverErrors.set(parsed.fieldErrors);
    this.formError.set(parsed.message);
  }

  // #endregion
}
