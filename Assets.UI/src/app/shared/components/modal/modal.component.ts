import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { LucideAngularModule, X } from 'lucide-angular';
import { FOCUSABLE_SELECTOR, ModalSize, SIZE_CLASSES } from './modal.config';

export type { ModalSize } from './modal.config';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './modal.component.html',
})
export class ModalComponent implements OnDestroy {
  // #region Fields

  protected readonly X = X;
  private readonly hostEl = inject(ElementRef<HTMLElement>);

  readonly isOpen = input(false);
  readonly title = input.required<string>();
  readonly subtitle = input<string | null>(null);
  readonly size = input<ModalSize>('md');
  readonly dirty = input(false);

  readonly close = output<void>();

  private readonly dialogPanel = viewChild<ElementRef<HTMLElement>>('dialogPanel');
  private previousFocus: HTMLElement | null = null;

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        this.previousFocus = document.activeElement as HTMLElement | null;
        queueMicrotask(() => {
          const panel = this.dialogPanel()?.nativeElement;
          if (!panel) {
            return;
          }
          const firstFocusable = panel.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
          (firstFocusable ?? panel).focus();
        });
      } else {
        this.restoreFocus();
      }
    });
  }

  // #endregion

  // #region Public Methods

  ngOnDestroy(): void {
    this.restoreFocus();
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKey(event: Event): void {
    if (!this.isOpen()) {
      return;
    }
    event.stopPropagation();
    this.close.emit();
  }

  @HostListener('document:keydown.tab', ['$event'])
  onTabKey(event: Event): void {
    if (!this.isOpen()) {
      return;
    }

    const panel = this.dialogPanel()?.nativeElement;
    if (!panel) {
      return;
    }

    const focusables = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      (el) => el.offsetParent !== null,
    );

    if (focusables.length === 0) {
      event.preventDefault();
      panel.focus();
      return;
    }

    const keyboardEvent = event as KeyboardEvent;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement as HTMLElement | null;

    if (!this.hostEl.nativeElement.contains(active)) {
      event.preventDefault();
      first.focus();
      return;
    }

    if (keyboardEvent.shiftKey && (active === first || active === panel)) {
      event.preventDefault();
      last.focus();
    } else if (!keyboardEvent.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  protected sizeClass(): string {
    return SIZE_CLASSES[this.size()];
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target !== event.currentTarget) {
      return;
    }
    if (!this.dirty()) {
      this.close.emit();
    }
  }

  // #endregion

  // #region Private Methods

  private restoreFocus(): void {
    if (this.previousFocus && typeof this.previousFocus.focus === 'function') {
      this.previousFocus.focus();
      this.previousFocus = null;
    }
  }

  // #endregion
}
