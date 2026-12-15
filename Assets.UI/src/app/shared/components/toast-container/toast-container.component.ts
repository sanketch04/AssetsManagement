import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideAngularModule, X } from 'lucide-angular';
import { ToastService, ToastType } from '../../../core/services/toast.service';
import { TOAST_STYLES } from './toast-container.config';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './toast-container.component.html',
})
export class ToastContainerComponent {
  // #region Fields

  protected readonly toastService = inject(ToastService);
  protected readonly X = X;

  // #endregion

  // #region Public Methods

  protected getStyle(type: ToastType) {
    return TOAST_STYLES[type];
  }

  // #endregion
}
