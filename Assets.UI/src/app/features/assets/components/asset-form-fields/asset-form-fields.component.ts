import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { Loader2, LucideAngularModule } from 'lucide-angular';
import { environment } from '../../../../../environments/environment';
import {
  ASSET_CONDITIONS,
  AssetCondition,
  AssetDetailDto,
  CategoryFieldDefinitionDto,
} from '../../../../core/models';
import { selectIsClientScope } from '../../../../core/state/scope/scope.selectors';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { ImageUploadComponent } from '../../../../shared/components/image-upload/image-upload.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { dateInputToIso, toDateInputValue } from '../../../../shared/utils/date.util';
import { getFieldError } from '../../../../shared/utils/error.util';
import { buildSpecsJsonPayload, findSpecValue } from '../../pages/asset-form/asset-form.util';
import { AssetsActions } from '../../state/assets.actions';
import {
  selectAssetCategories,
  selectAssetClients,
  selectAssetFormLoading,
  selectAssetFormReady,
  selectAssetFormSaveError,
  selectAssetFormSaveStatus,
  selectAssetImageBusy,
  selectAssetImageStatus,
  selectLoadedAsset,
} from '../../state/assets.selectors';
import { AssetSpecsSectionComponent } from '../asset-specs-section/asset-specs-section.component';

@Component({
  selector: 'app-asset-form-fields',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    LucideAngularModule,
    SkeletonComponent,
    ImageUploadComponent,
    ConfirmDialogComponent,
    AssetSpecsSectionComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './asset-form-fields.component.html',
})
export class AssetFormFieldsComponent implements OnInit {
  // #region Fields

  protected readonly Loader2 = Loader2;
  protected readonly conditions = ASSET_CONDITIONS;

  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);

  readonly assetId = input<number | null>(null);
  readonly defaultClientId = input<number | null>(null);
  readonly layout = input<'page' | 'modal'>('page');
  readonly redirectOnCreate = input(true);
  readonly autoFocusFirst = input(false);

  readonly saved = output<AssetDetailDto>();

  private readonly imageUpload = viewChild<ImageUploadComponent>('imageUpload');
  private readonly categorySelect = viewChild<ElementRef<HTMLSelectElement>>('categorySelect');

  protected readonly categories = this.store.selectSignal(selectAssetCategories);
  private readonly clients = this.store.selectSignal(selectAssetClients);
  private readonly isClientScope = this.store.selectSignal(selectIsClientScope);
  protected readonly loadedAsset = this.store.selectSignal(selectLoadedAsset);
  protected readonly loading = this.store.selectSignal(selectAssetFormLoading);
  private readonly formReady = this.store.selectSignal(selectAssetFormReady);
  private readonly formSaveStatus = this.store.selectSignal(selectAssetFormSaveStatus);
  private readonly formSaveError = this.store.selectSignal(selectAssetFormSaveError);
  readonly imageBusy = this.store.selectSignal(selectAssetImageBusy);
  private readonly imageStatus = this.store.selectSignal(selectAssetImageStatus);

  readonly submitting = computed(() => this.formSaveStatus() === 'pending');
  private readonly clientError = signal<string | null>(null);
  protected readonly formError = computed(
    () => this.clientError() ?? this.formSaveError()?.message ?? null,
  );
  protected readonly serverErrors = computed(() => this.formSaveError()?.fieldErrors ?? {});

  protected readonly removeImageConfirmOpen = signal(false);
  protected readonly pendingImageFile = signal<File | null>(null);
  protected readonly selectedCategoryId = signal<number | null>(null);
  private focusedOnOpen = false;

  protected readonly isEditMode = computed(() => this.assetId() !== null);
  protected readonly effectiveClientScope = computed(() => {
    const existing = this.loadedAsset();
    if (existing) {
      return existing.isClientAsset;
    }
    return this.defaultClientId() !== null || this.isClientScope();
  });

  protected readonly clientOptions = computed(() => {
    const list = this.clients();
    const existing = this.loadedAsset();
    if (
      existing?.clientId &&
      existing.clientName &&
      !list.some((c) => c.id === existing.clientId)
    ) {
      return [
        ...list,
        {
          id: existing.clientId,
          code: existing.clientCode ?? '',
          name: existing.clientName,
          contactPersonName: '',
          contactEmail: '',
        },
      ];
    }
    return list;
  });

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
    clientId: [''],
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

  // #region Constructor

  constructor() {
    effect(() => {
      if (this.formReady()) {
        const asset = untracked(() => this.loadedAsset());
        if (asset) {
          untracked(() => this.populateEditForm(asset));
        } else {
          untracked(() => {
            this.updateClientAndCostRules();
            const presetClient = this.defaultClientId();
            if (presetClient) {
              this.form.controls.clientId.setValue(String(presetClient));
            }
          });
        }

        if (untracked(() => this.autoFocusFirst()) && !this.focusedOnOpen) {
          this.focusedOnOpen = true;
          queueMicrotask(() => this.categorySelect()?.nativeElement.focus());
        }
      }
    });

    effect(() => {
      const status = this.formSaveStatus();
      const asset = untracked(() => this.loadedAsset());
      if (status === 'succeeded' && asset) {
        untracked(() => this.saved.emit(asset));
      }
    });

    effect(() => {
      const status = this.imageStatus();
      if (status === 'succeeded' || status === 'failed') {
        untracked(() => {
          this.imageUpload()?.clearLocalPreview();
          this.removeImageConfirmOpen.set(false);
          this.store.dispatch(AssetsActions.resetImageStatus());
        });
      }
    });
  }

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.store.dispatch(AssetsActions.clearFormState());
    this.store.dispatch(AssetsActions.loadFormData({ assetId: this.assetId() }));
  }

  hasUnsavedChanges(): boolean {
    return (
      (this.form.dirty || this.pendingImageFile() !== null) &&
      this.formSaveStatus() !== 'succeeded'
    );
  }

  submit(): void {
    this.onSubmit();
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

    this.store.dispatch(AssetsActions.uploadImage({ assetId: editId, file }));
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

    this.store.dispatch(AssetsActions.removeImage({ assetId: editId }));
  }

  protected onSubmit(): void {
    if (this.submitting()) {
      return;
    }

    this.clientError.set(null);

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

    const specsJson = buildSpecsJsonPayload(
      this.selectedCategory()?.fields ?? [],
      this.form.controls.specs.getRawValue(),
    );
    const purchaseDateIso = dateInputToIso(raw.purchaseDate);
    if (!purchaseDateIso) {
      this.clientError.set('Valid purchase date is required.');
      return;
    }
    const warrantyIso = raw.warrantyExpiryDate ? dateInputToIso(raw.warrantyExpiryDate) : null;

    const existing = this.loadedAsset();
    const isClient = this.effectiveClientScope();
    const clientIdVal = isClient ? Number(raw.clientId) : null;

    if (existing) {
      this.store.dispatch(
        AssetsActions.updateAsset({
          id: existing.id,
          request: {
            categoryId: existing.categoryId,
            clientId: existing.clientId,
            serialNumber: raw.serialNumber.trim() || null,
            name: raw.name.trim(),
            brand: raw.brand.trim(),
            model: raw.model.trim(),
            purchaseDate: purchaseDateIso,
            cost: isClient ? 0 : Number(raw.cost),
            warrantyExpiryDate: warrantyIso,
            location: raw.location.trim(),
            currentCondition: raw.currentCondition,
            specsJson,
            notes: raw.notes.trim() || null,
            rowVersion: existing.rowVersion,
          },
        }),
      );
      return;
    }

    this.store.dispatch(
      AssetsActions.createAsset({
        request: {
          categoryId: Number(raw.categoryId),
          clientId: clientIdVal,
          serialNumber: raw.serialNumber.trim() || null,
          name: raw.name.trim(),
          brand: raw.brand.trim(),
          model: raw.model.trim(),
          purchaseDate: purchaseDateIso,
          cost: isClient ? 0 : Number(raw.cost),
          warrantyExpiryDate: warrantyIso,
          location: raw.location.trim(),
          currentCondition: raw.currentCondition,
          specsJson,
          notes: raw.notes.trim() || null,
        },
        pendingImageFile: this.pendingImageFile(),
        redirectToDetail: this.redirectOnCreate(),
      }),
    );
  }

  protected getError(
    field:
      | 'categoryId'
      | 'clientId'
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

  protected formatEnumLabel(value: string): string {
    return value.replace(/([a-z])([A-Z])/g, '$1 $2');
  }

  // #endregion

  // #region Private Methods

  private populateEditForm(asset: AssetDetailDto): void {
    this.selectedCategoryId.set(asset.categoryId);

    this.form.patchValue({
      categoryId: String(asset.categoryId),
      clientId: asset.clientId ? String(asset.clientId) : '',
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
    this.form.controls.clientId.disable();
    this.updateClientAndCostRules();
    this.updateSerialRequirement();
    this.rebuildSpecsGroup(this.selectedCategory()?.fields ?? [], asset.specs ?? {});
    this.form.markAsPristine();
  }

  private updateClientAndCostRules(): void {
    const isClient = this.effectiveClientScope();
    const clientCtrl = this.form.controls.clientId;
    const costCtrl = this.form.controls.cost;

    clientCtrl.setValidators(isClient ? [Validators.required] : []);
    costCtrl.setValidators(
      isClient
        ? [Validators.min(0), Validators.max(10_000_000)]
        : [Validators.required, Validators.min(0.01), Validators.max(10_000_000)],
    );

    if (isClient && !this.isEditMode()) {
      costCtrl.setValue(0, { emitEvent: false });
    }

    clientCtrl.updateValueAndValidity({ emitEvent: false });
    costCtrl.updateValueAndValidity({ emitEvent: false });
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
      const existingVal = findSpecValue(values, field.key);
      let initial: unknown = existingVal ?? (field.type === 'boolean' ? false : '');
      if (field.type === 'date' && typeof initial === 'string' && initial) {
        initial = initial.slice(0, 10);
      }

      const validators = field.required && field.type !== 'boolean' ? [Validators.required] : [];
      group[field.key] = new FormControl(initial, validators);
    }

    this.form.setControl('specs', new FormGroup(group));
  }

  // #endregion
}
