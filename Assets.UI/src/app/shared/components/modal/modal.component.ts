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
  signal,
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

  private static nextId = 1;
  private static readonly openStack: ModalComponent[] = [];
  private static savedBodyOverflow = '';

  protected readonly X = X;
  private readonly hostEl = inject(ElementRef<HTMLElement>);

  readonly isOpen = input(false);
  readonly title = input('');
  readonly subtitle = input<string | null>(null);
  readonly size = input<ModalSize>('md');
  readonly dirty = input(false);
  readonly emitCloseWhenDirty = input(false);
  readonly customHeader = input(false);
  readonly titleElementId = input<string | null>(null);
  readonly backdropPaddingClass = input('p-4');
  readonly panelMaxHeightClass = input('max-h-[90vh]');
  readonly bodyPaddingClass = input('px-6 py-5');

  readonly close = output<void>();

  protected readonly titleId = signal(`app-modal-title-${ModalComponent.nextId++}`);
  private readonly dialogPanel = viewChild<ElementRef<HTMLElement>>('dialogPanel');
  private previousFocus: HTMLElement | null = null;
  private stacked = false;

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        this.pushOpenStack();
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
        this.popOpenStack();
        this.restoreFocus();
      }
    });
  }

  // #endregion

  // #region Public Methods

  ngOnDestroy(): void {
    this.popOpenStack();
    this.restoreFocus();
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKey(event: Event): void {
    if (!this.isTopMostModal()) {
      return;
    }
    event.stopPropagation();
    this.close.emit();
  }

  @HostListener('document:keydown.tab', ['$event'])
  onTabKey(event: Event): void {
    if (!this.isTopMostModal()) {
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
    return `${SIZE_CLASSES[this.size()]} ${this.panelMaxHeightClass()}${this.customHeader() ? ' overflow-hidden' : ''}`;
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target !== event.currentTarget) {
      return;
    }
    if (!this.dirty() || this.emitCloseWhenDirty()) {
      this.close.emit();
    }
  }

  // #endregion

  // #region Private Methods

  private isTopMostModal(): boolean {
    return this.isOpen() && ModalComponent.openStack.at(-1) === this;
  }

  private pushOpenStack(): void {
    if (this.stacked) {
      return;
    }
    if (ModalComponent.openStack.length === 0) {
      ModalComponent.savedBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    ModalComponent.openStack.push(this);
    this.stacked = true;
  }

  private popOpenStack(): void {
    if (!this.stacked) {
      return;
    }
    const index = ModalComponent.openStack.indexOf(this);
    if (index !== -1) {
      ModalComponent.openStack.splice(index, 1);
    }
    this.stacked = false;
    if (ModalComponent.openStack.length === 0) {
      document.body.style.overflow = ModalComponent.savedBodyOverflow;
    }
  }

  private restoreFocus(): void {
    if (
      this.previousFocus &&
      typeof this.previousFocus.focus === 'function' &&
      document.contains(this.previousFocus)
    ) {
      this.previousFocus.focus();
    }
    this.previousFocus = null;
  }

  // #endregion
}
