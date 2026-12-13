import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (variant()) {
      @case ('cards') {
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          @for (item of rowIndices(); track item) {
            <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-xs animate-pulse">
              <div class="h-3.5 w-24 rounded bg-slate-200"></div>
              <div class="mt-3 h-7 w-20 rounded bg-slate-200"></div>
              <div class="mt-2 h-3 w-32 rounded bg-slate-100"></div>
            </div>
          }
        </div>
      }
      @case ('table') {
        <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs animate-pulse">
          <div class="border-b border-slate-200 bg-slate-50 px-4 py-3 flex gap-4">
            @for (col of colIndices(); track col) {
              <div class="h-3.5 flex-1 rounded bg-slate-200"></div>
            }
          </div>
          @for (row of rowIndices(); track row) {
            <div class="border-b border-slate-100 px-4 py-3.5 flex gap-4 last:border-b-0">
              @for (col of colIndices(); track col) {
                <div class="h-4 flex-1 rounded bg-slate-100"></div>
              }
            </div>
          }
        </div>
      }
      @case ('detail') {
        <div class="space-y-6 animate-pulse">
          <div class="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div class="flex flex-col gap-6 sm:flex-row">
              <div class="h-40 w-40 shrink-0 rounded-xl bg-slate-200"></div>
              <div class="flex-1 space-y-3">
                <div class="h-6 w-1/3 rounded bg-slate-200"></div>
                <div class="h-4 w-1/4 rounded bg-slate-100"></div>
                <div class="h-4 w-1/2 rounded bg-slate-100"></div>
              </div>
            </div>
          </div>
          <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div class="h-56 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"></div>
            <div class="h-56 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"></div>
          </div>
        </div>
      }
      @default {
        <div class="space-y-2.5 animate-pulse">
          @for (row of rowIndices(); track row) {
            <div class="h-4 w-full rounded bg-slate-200"></div>
          }
        </div>
      }
    }
  `,
})
export class SkeletonComponent {
  // #region Fields

  readonly variant = input<'table' | 'cards' | 'detail' | 'text'>('table');
  readonly rows = input(5);
  readonly columns = input(5);

  readonly rowIndices = computed(() => Array.from({ length: this.rows() }, (_, i) => i));
  readonly colIndices = computed(() => Array.from({ length: this.columns() }, (_, i) => i));

  // #endregion
}
