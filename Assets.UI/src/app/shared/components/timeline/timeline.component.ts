import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  AlertTriangle,
  Archive,
  ArrowRightLeft,
  CheckCircle2,
  LucideAngularModule,
  LucideIconData,
  Pencil,
  PlusCircle,
  RefreshCw,
  UserCheck,
  Wrench,
} from 'lucide-angular';
import { AssetHistoryDto, AssetHistoryEventType } from '../../../core/models';
import { LocalDateTimePipe } from '../../pipes/local-date-time.pipe';

interface EventStyle {
  icon: LucideIconData;
  badgeClasses: string;
}

const EVENT_STYLES: Record<AssetHistoryEventType, EventStyle> = {
  Created: {
    icon: PlusCircle,
    badgeClasses: 'bg-indigo-50 text-indigo-600 ring-indigo-200',
  },
  Updated: {
    icon: Pencil,
    badgeClasses: 'bg-slate-100 text-slate-600 ring-slate-200',
  },
  Assigned: {
    icon: UserCheck,
    badgeClasses: 'bg-blue-50 text-blue-600 ring-blue-200',
  },
  Collected: {
    icon: ArrowRightLeft,
    badgeClasses: 'bg-emerald-50 text-emerald-600 ring-emerald-200',
  },
  DamageReported: {
    icon: AlertTriangle,
    badgeClasses: 'bg-red-50 text-red-600 ring-red-200',
  },
  SentToRepair: {
    icon: Wrench,
    badgeClasses: 'bg-amber-50 text-amber-700 ring-amber-200',
  },
  Repaired: {
    icon: CheckCircle2,
    badgeClasses: 'bg-emerald-50 text-emerald-600 ring-emerald-200',
  },
  Retired: {
    icon: Archive,
    badgeClasses: 'bg-slate-100 text-slate-600 ring-slate-300',
  },
  StatusChanged: {
    icon: RefreshCw,
    badgeClasses: 'bg-slate-100 text-slate-600 ring-slate-200',
  },
};

@Component({
  selector: 'app-timeline',
  standalone: true,
  imports: [LucideAngularModule, LocalDateTimePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ol class="relative space-y-6 before:absolute before:top-2 before:bottom-2 before:left-4 before:w-px before:bg-slate-200">
      @for (item of items(); track item.id) {
        @let style = getStyle(item.eventType);
        <li class="relative flex gap-4 pl-0">
          <div
            class="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-4 ring-white"
            [class]="style.badgeClasses"
          >
            <lucide-icon [img]="style.icon" class="h-4 w-4" />
          </div>
          <div class="min-w-0 flex-1 pt-0.5">
            <p class="text-sm text-slate-800">{{ item.description }}</p>
            <div class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span>By {{ item.performedByName }}</span>
              @if (item.employeeName) {
                <span>Employee: {{ item.employeeName }}</span>
              }
              <span>{{ item.eventOn | localDateTime }}</span>
            </div>
          </div>
        </li>
      }
    </ol>
  `,
})
export class TimelineComponent {
  // #region Fields

  readonly items = input.required<AssetHistoryDto[]>();

  // #endregion

  // #region Public Methods

  protected getStyle(eventType: AssetHistoryEventType): EventStyle {
    return EVENT_STYLES[eventType] ?? EVENT_STYLES.StatusChanged;
  }

  // #endregion
}
