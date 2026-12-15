import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AlertTriangle, Loader2, LucideAngularModule } from 'lucide-angular';
import { ModalComponent } from '../modal/modal.component';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [ModalComponent, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './confirm-dialog.component.html',
})
export class ConfirmDialogComponent {
  // #region Fields

  protected readonly AlertTriangle = AlertTriangle;
  protected readonly Loader2 = Loader2;

  readonly isOpen = input(false);
  readonly title = input('Confirm action');
  readonly message = input.required<string>();
  readonly confirmLabel = input('Confirm');
  readonly cancelLabel = input('Cancel');
  readonly tone = input<'danger' | 'primary'>('danger');
  readonly loading = input(false);

  readonly confirm = output<void>();
  readonly cancel = output<void>();

  // #endregion
}
