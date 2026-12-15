import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './skeleton.component.html',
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
