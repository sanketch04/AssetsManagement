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
  templateUrl: './searchable-select.component.html',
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
  readonly ariaLabel = input<string | null>(null);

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
