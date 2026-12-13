import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ChevronLeft, ChevronRight, LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-3 border-t border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex items-center gap-4 text-sm text-slate-600">
        <span>
          @if (totalCount() > 0) {
            <span class="font-medium text-slate-900">{{ startItem() }}-{{ endItem() }}</span>
            of
            <span class="font-medium text-slate-900">{{ totalCount() }}</span>
          } @else {
            0 results
          }
        </span>

        <label class="inline-flex items-center gap-2 text-xs text-slate-500">
          <span>Rows:</span>
          <select
            [value]="pageSize()"
            (change)="onPageSizeSelect($event)"
            aria-label="Rows per page"
            class="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            @for (size of pageSizeOptions(); track size) {
              <option [value]="size" [selected]="size === pageSize()">{{ size }}</option>
            }
          </select>
        </label>
      </div>

      <div class="flex items-center gap-2">
        <span class="mr-2 text-xs text-slate-500">
          Page {{ totalPages() > 0 ? page() : 0 }} of {{ totalPages() }}
        </span>
        <button
          type="button"
          [disabled]="!hasPreviousPage()"
          (click)="pageChange.emit(page() - 1)"
          class="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <lucide-icon [img]="ChevronLeft" class="h-3.5 w-3.5" />
          Prev
        </button>
        <button
          type="button"
          [disabled]="!hasNextPage()"
          (click)="pageChange.emit(page() + 1)"
          class="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next
          <lucide-icon [img]="ChevronRight" class="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  `,
})
export class PaginationComponent {
  // #region Fields

  protected readonly ChevronLeft = ChevronLeft;
  protected readonly ChevronRight = ChevronRight;

  readonly page = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly totalCount = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly hasPreviousPage = input.required<boolean>();
  readonly hasNextPage = input.required<boolean>();
  readonly pageSizeOptions = input<number[]>([10, 20, 50, 100]);

  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();

  readonly startItem = computed(() => {
    if (this.totalCount() === 0) {
      return 0;
    }
    return (this.page() - 1) * this.pageSize() + 1;
  });

  readonly endItem = computed(() =>
    Math.min(this.page() * this.pageSize(), this.totalCount()),
  );

  // #endregion

  // #region Public Methods

  protected onPageSizeSelect(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const nextSize = Number(select.value);
    if (Number.isFinite(nextSize) && nextSize > 0) {
      this.pageSizeChange.emit(nextSize);
    }
  }

  // #endregion
}
