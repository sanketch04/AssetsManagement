import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ImagePlus, LucideAngularModule, Trash2, Upload } from 'lucide-angular';

const MAX_SIZE_BYTES = 2 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

@Component({
  selector: 'app-image-upload',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-3">
      @if (displayPreviewUrl()) {
        <div class="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
          <img
            [src]="displayPreviewUrl()"
            alt="Asset preview"
            class="h-28 w-28 rounded-lg border border-slate-200 bg-white object-cover"
          />
          <div class="flex flex-1 flex-col gap-2">
            <p class="text-sm font-medium text-slate-700">
              {{ selectedFileName() ?? 'Current asset image' }}
            </p>
            <p class="text-xs text-slate-500">JPG, JPEG, PNG or WebP up to 2 MB.</p>
            <div class="flex flex-wrap items-center gap-2 pt-1">
              <label
                class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-within:ring-2 focus-within:ring-indigo-500"
              >
                <lucide-icon [img]="Upload" class="h-3.5 w-3.5" />
                Replace
                <input
                  type="file"
                  class="sr-only"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  [disabled]="busy()"
                  (change)="onFileInputChange($event)"
                />
              </label>

              <button
                type="button"
                [disabled]="busy()"
                (click)="onRemoveClick()"
                class="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
              >
                <lucide-icon [img]="Trash2" class="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      } @else {
        <label
          (dragover)="onDragOver($event)"
          (dragleave)="onDragLeave()"
          (drop)="onDrop($event)"
          class="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors focus-within:ring-2 focus-within:ring-indigo-500"
          [class]="
            isDragging()
              ? 'border-indigo-500 bg-indigo-50/50'
              : 'border-slate-300 bg-slate-50/60 hover:border-slate-400 hover:bg-slate-50'
          "
        >
          <div class="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-500 shadow-xs ring-1 ring-slate-200">
            <lucide-icon [img]="ImagePlus" class="h-5 w-5" />
          </div>
          <p class="mt-3 text-sm font-medium text-slate-700">
            Click to upload or drag and drop
          </p>
          <p class="mt-1 text-xs text-slate-500">JPG, JPEG, PNG or WebP (max 2 MB)</p>
          <input
            type="file"
            class="sr-only"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            [disabled]="busy()"
            (change)="onFileInputChange($event)"
          />
        </label>
      }

      @if (errorMessage()) {
        <p class="text-xs font-medium text-red-600">{{ errorMessage() }}</p>
      }
    </div>
  `,
})
export class ImageUploadComponent {
  // #region Fields

  protected readonly ImagePlus = ImagePlus;
  protected readonly Upload = Upload;
  protected readonly Trash2 = Trash2;

  readonly existingImageUrl = input<string | null>(null);
  readonly busy = input(false);

  readonly fileSelected = output<File>();
  readonly removeRequested = output<void>();

  protected readonly isDragging = signal(false);
  protected readonly localPreviewUrl = signal<string | null>(null);
  protected readonly selectedFileName = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly displayPreviewUrl = computed(
    () => this.localPreviewUrl() ?? this.existingImageUrl(),
  );

  // #endregion

  // #region Public Methods

  clearLocalPreview(): void {
    this.localPreviewUrl.set(null);
    this.selectedFileName.set(null);
    this.errorMessage.set(null);
  }

  protected onFileInputChange(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    inputEl.value = '';
    if (file) {
      this.handleFile(file);
    }
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(true);
  }

  protected onDragLeave(): void {
    this.isDragging.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      this.handleFile(file);
    }
  }

  protected onRemoveClick(): void {
    this.errorMessage.set(null);
    if (this.localPreviewUrl()) {
      this.clearLocalPreview();
    }
    this.removeRequested.emit();
  }

  // #endregion

  // #region Private Methods

  private handleFile(file: File): void {
    this.errorMessage.set(null);

    const ext = file.name.includes('.')
      ? file.name.substring(file.name.lastIndexOf('.')).toLowerCase()
      : '';
    const validExt = ALLOWED_EXTENSIONS.includes(ext);
    const validMime = !file.type || ALLOWED_MIME_TYPES.includes(file.type.toLowerCase());

    if (!validExt || !validMime) {
      this.errorMessage.set('Only JPG, JPEG, PNG, or WebP images are allowed.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      this.errorMessage.set('Image size must be 2 MB or less.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      this.localPreviewUrl.set(typeof reader.result === 'string' ? reader.result : null);
      this.selectedFileName.set(file.name);
      this.fileSelected.emit(file);
    };
    reader.readAsDataURL(file);
  }

  // #endregion
}
