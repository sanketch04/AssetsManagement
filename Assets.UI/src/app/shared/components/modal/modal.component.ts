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

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (isOpen()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-[1px]"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="title()"
        (click)="onBackdropClick($event)"
      >
        <div
          #dialogPanel
          tabindex="-1"
          class="relative w-full rounded-xl border border-slate-200 bg-white shadow-xl focus:outline-none"
          [class]="sizeClass()"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
            <div class="min-w-0">
              <h2 class="text-base font-semibold text-slate-900">{{ title() }}</h2>
              @if (subtitle()) {
                <p class="mt-0.5 text-sm text-slate-500">{{ subtitle() }}</p>
              }
            </div>
            <button
              type="button"
              (click)="close.emit()"
              aria-label="Close modal"
              class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <lucide-icon [img]="X" class="h-4 w-4" />
            </button>
          </div>

          <div class="max-h-[calc(100vh-11rem)] overflow-y-auto px-6 py-5">
            <ng-content />
          </div>
        </div>
      </div>
    }
  `,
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
