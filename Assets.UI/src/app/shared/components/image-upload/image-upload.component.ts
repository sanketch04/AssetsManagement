import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ImagePlus, LucideAngularModule, Trash2, Upload } from 'lucide-angular';
import {
  ALLOWED_EXTENSIONS,
  ALLOWED_MIME_TYPES,
  MAX_SIZE_BYTES,
} from './image-upload.config';

@Component({
  selector: 'app-image-upload',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './image-upload.component.html',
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
