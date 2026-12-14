import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  forwardRef,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ChevronDown, LucideAngularModule, Search, X } from 'lucide-angular';

export interface SelectOption<T = number> {
  value: T;
  label: string;
  secondary?: string;
  searchText?: string;
}

@Component({
  selector: 'app-searchable-select',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SearchableSelectComponent),
      multi: true,
    },
  ],
  template: `
    <div class="relative">
      <div class="relative">
        <input
          type="text"
          role="combobox"
          [id]="inputId()"
          [attr.aria-expanded]="isOpen()"
          [attr.aria-controls]="listId()"
          aria-autocomplete="list"
          [disabled]="disabled()"
          [placeholder]="placeholder()"
          [value]="displayText()"
          (focus)="openDropdown()"
          (input)="onSearchInput($event)"
          (keydown)="onKeyDown($event)"
          class="w-full rounded-lg border border-slate-300 bg-white py-2 pr-14 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-100"
        />

        <div class="absolute inset-y-0 right-0 flex items-center gap-0.5 pr-2">
          @if (clearable() && selectedValue() !== null && !disabled()) {
            <button
              type="button"
              (click)="clearSelection($event)"
              aria-label="Clear selection"
              class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <lucide-icon [img]="X" class="h-3.5 w-3.5" />
            </button>
          }
          <button
            type="button"
            [disabled]="disabled()"
            (click)="toggleDropdown()"
            aria-label="Toggle options"
            tabindex="-1"
            class="rounded p-1 text-slate-400 hover:text-slate-600"
          >
            <lucide-icon [img]="ChevronDown" class="h-4 w-4" />
          </button>
        </div>
      </div>

      @if (isOpen()) {
        <ul
          [id]="listId()"
          role="listbox"
          class="absolute z-40 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
        >
          @if (filteredOptions().length === 0) {
            <li class="flex items-center gap-2 px-3 py-2.5 text-sm text-slate-500">
              <lucide-icon [img]="Search" class="h-4 w-4 text-slate-400" />
              {{ emptyText() }}
            </li>
          } @else {
            @for (opt of filteredOptions(); track opt.value; let i = $index) {
              <li
                role="option"
                [attr.aria-selected]="opt.value === selectedValue()"
                (mousedown)="selectOption(opt, $event)"
                (mouseenter)="highlightedIndex.set(i)"
                class="cursor-pointer px-3 py-2 text-sm transition-colors"
                [class]="
                  i === highlightedIndex()
                    ? 'bg-indigo-50 text-indigo-900'
                    : opt.value === selectedValue()
                      ? 'bg-slate-50 font-medium text-slate-900'
                      : 'text-slate-700 hover:bg-slate-50'
                "
              >
                <div class="font-medium">{{ opt.label }}</div>
                @if (opt.secondary) {
                  <div class="text-xs text-slate-500">{{ opt.secondary }}</div>
                }
              </li>
            }
          }
        </ul>
      }
    </div>
  `,
})
export class SearchableSelectComponent<T = number> implements ControlValueAccessor {
  // #region Fields

  protected readonly X = X;
  protected readonly ChevronDown = ChevronDown;
  protected readonly Search = Search;

  private readonly hostEl = inject(ElementRef<HTMLElement>);
  private static nextId = 1;
  private readonly uid = SearchableSelectComponent.nextId++;

  readonly options = input<SelectOption<T>[]>([]);
  readonly placeholder = input('Select an option...');
  readonly emptyText = input('No matching results');
  readonly clearable = input(true);
  readonly inputId = input(`searchable-select-${this.uid}`);

  readonly valueChange = output<T | null>();

  protected readonly listId = computed(() => `${this.inputId()}-listbox`);
  protected readonly isOpen = signal(false);
  protected readonly searchQuery = signal('');
  protected readonly selectedValue = signal<T | null>(null);
  protected readonly disabled = signal(false);
  protected readonly highlightedIndex = signal(0);

  private onChange: (value: T | null) => void = () => {};
  private onTouched: () => void = () => {};

  protected readonly selectedOption = computed(() => {
    const val = this.selectedValue();
    return this.options().find((o) => o.value === val) ?? null;
  });

  protected readonly displayText = computed(() => {
    if (this.isOpen()) {
      return this.searchQuery();
    }
    return this.selectedOption()?.label ?? '';
  });

  protected readonly filteredOptions = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const list = this.options();
    if (!query) {
      return list;
    }
    return list.filter((opt) => {
      const hay = `${opt.label} ${opt.secondary ?? ''} ${opt.searchText ?? ''}`.toLowerCase();
      return hay.includes(query);
    });
  });

  // #endregion

  // #region Public Methods

  writeValue(value: T | null): void {
    this.selectedValue.set(value ?? null);
    if (!untracked(() => this.isOpen())) {
      this.searchQuery.set('');
    }
  }

  registerOnChange(fn: (value: T | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  @HostListener('document:mousedown', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen()) {
      return;
    }
    if (!this.hostEl.nativeElement.contains(event.target as Node)) {
      this.closeDropdown();
    }
  }

  protected openDropdown(): void {
    if (this.disabled()) {
      return;
    }
    this.searchQuery.set('');
    this.highlightedIndex.set(0);
    this.isOpen.set(true);
  }

  protected toggleDropdown(): void {
    if (this.isOpen()) {
      this.closeDropdown();
    } else {
      this.openDropdown();
    }
  }

  protected closeDropdown(): void {
    this.isOpen.set(false);
    this.searchQuery.set('');
    this.onTouched();
  }

  protected onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    if (!this.isOpen()) {
      this.isOpen.set(true);
    }
    this.searchQuery.set(value);
    this.highlightedIndex.set(0);
  }

  protected selectOption(option: SelectOption<T>, event?: Event): void {
    event?.preventDefault();
    this.selectedValue.set(option.value);
    this.onChange(option.value);
    this.valueChange.emit(option.value);
    this.closeDropdown();
  }

  protected clearSelection(event: Event): void {
    event.stopPropagation();
    this.selectedValue.set(null);
    this.searchQuery.set('');
    this.onChange(null);
    this.valueChange.emit(null);
    this.onTouched();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    const list = this.filteredOptions();

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!this.isOpen()) {
          this.openDropdown();
        } else if (list.length > 0) {
          this.highlightedIndex.update((i) => (i + 1) % list.length);
        }
        break;

      case 'ArrowUp':
        event.preventDefault();
        if (!this.isOpen()) {
          this.openDropdown();
        } else if (list.length > 0) {
          this.highlightedIndex.update((i) => (i - 1 + list.length) % list.length);
        }
        break;

      case 'Enter':
        if (this.isOpen() && list.length > 0) {
          event.preventDefault();
          const index = Math.min(this.highlightedIndex(), list.length - 1);
          this.selectOption(list[index]);
        }
        break;

      case 'Escape':
        if (this.isOpen()) {
          event.preventDefault();
          event.stopPropagation();
          this.closeDropdown();
        }
        break;
    }
  }

  // #endregion
}
