import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArrowLeft, LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './page-header.component.html',
})
export class PageHeaderComponent {
  // #region Fields

  protected readonly ArrowLeft = ArrowLeft;

  readonly title = input.required<string>();
  readonly subtitle = input<string | null>(null);
  readonly backTo = input<string | unknown[] | null>(null);
  readonly backLabel = input('Back');

  // #endregion
}
