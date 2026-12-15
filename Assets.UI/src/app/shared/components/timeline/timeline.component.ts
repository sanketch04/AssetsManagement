import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { environment } from '../../../../environments/environment';
import { AssetHistoryDto, AssetStatus } from '../../../core/models';
import { LocalDatePipe } from '../../pipes/local-date.pipe';
import { LocalDateTimePipe } from '../../pipes/local-date-time.pipe';
import { parseUtc } from '../../utils/date.util';
import {
  EVENT_STYLES,
  FILTERS,
  FILTER_TYPES,
  LifecycleSegment,
  STATE_ORDER,
  STATE_STYLES,
  TimelineFilter,
  TimelineGroup,
  TimelineRow,
} from './timeline.config';
import {
  buildSegments,
  computeStats,
  formatDuration,
  initials,
  relativeTime,
  sortAscending,
} from './timeline.util';

@Component({
  selector: 'app-timeline',
  standalone: true,
  imports: [LucideAngularModule, LocalDatePipe, LocalDateTimePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './timeline.component.html',
})
export class TimelineComponent {
  // #region Fields

  /** History events, newest first (as returned by the API). */
  readonly items = input.required<AssetHistoryDto[]>();

  /** The asset's real status; makes the last bar segment always match the page header. */
  readonly currentStatus = input<AssetStatus | null>(null);

  protected readonly filter = signal<TimelineFilter>('all');
  protected readonly filters = FILTERS;
  protected readonly stateStyles = STATE_STYLES;

  private readonly ascending = computed(() => sortAscending(this.items()));

  protected readonly segments = computed<LifecycleSegment[]>(() =>
    buildSegments(this.ascending(), this.currentStatus(), new Date()),
  );

  protected readonly lifecycleStart = computed(() => this.segments().at(0)?.startRaw ?? null);

  protected readonly statTiles = computed(() => {
    const stats = computeStats(this.ascending(), this.segments(), new Date());
    return [
      { label: 'In service for', value: stats.inService },
      { label: 'Times assigned', value: String(stats.timesAssigned) },
      { label: 'Utilization', value: `${stats.utilizationPercent}%` },
      { label: 'Damage reports', value: String(stats.damageReports) },
    ];
  });

  protected readonly legend = computed(() => {
    const totals = new Map<AssetStatus, number>();
    for (const segment of this.segments()) {
      totals.set(segment.status, (totals.get(segment.status) ?? 0) + segment.durationMs);
    }

    return STATE_ORDER.filter((status) => totals.has(status)).map((status) => ({
      status,
      label: STATE_STYLES[status].label,
      dot: STATE_STYLES[status].dot,
      duration: formatDuration(totals.get(status) ?? 0),
    }));
  });

  private readonly rows = computed<TimelineRow[]>(() => this.buildRows());

  protected readonly counts = computed<Record<TimelineFilter, number>>(() => {
    const rows = this.rows();
    const countOf = (key: TimelineFilter): number => {
      const types = FILTER_TYPES[key];
      return types ? rows.filter((r) => types.includes(r.item.eventType)).length : rows.length;
    };

    return {
      all: countOf('all'),
      assignments: countOf('assignments'),
      repairs: countOf('repairs'),
      damage: countOf('damage'),
    };
  });

  protected readonly groups = computed<TimelineGroup[]>(() => this.buildGroups());

  // #endregion

  // #region Public Methods

  protected setFilter(key: TimelineFilter): void {
    this.filter.set(key);
  }

  protected segmentLabel(segment: LifecycleSegment): string {
    return segment.holder ?? STATE_STYLES[segment.status].label;
  }

  protected segmentAria(segment: LifecycleSegment): string {
    const holder = segment.holder ? ` - ${segment.holder}` : '';
    return `${STATE_STYLES[segment.status].label}${holder}, ${segment.duration}`;
  }

  // #endregion

  // #region Private Methods

  private buildRows(): TimelineRow[] {
    const now = new Date();
    const rows: TimelineRow[] = [];
    let lastAssignedAt: Date | null = null;

    for (const item of this.ascending()) {
      const at = parseUtc(item.eventOn);
      let heldFor: string | null = null;

      if (item.eventType === 'Assigned') {
        lastAssignedAt = at;
      } else if (item.eventType === 'Collected' && at && lastAssignedAt) {
        heldFor = formatDuration(at.getTime() - lastAssignedAt.getTime());
        lastAssignedAt = null;
      }

      rows.push({
        item,
        style: EVENT_STYLES[item.eventType] ?? EVENT_STYLES.StatusChanged,
        at,
        relative: relativeTime(at, now),
        heldFor,
        performerInitials: initials(item.performedByName),
        isLatest: false,
      });
    }

    rows.reverse();
    const newest = rows.at(0);
    if (newest) {
      newest.isLatest = true;
    }
    return rows;
  }

  private buildGroups(): TimelineGroup[] {
    const allowed = FILTER_TYPES[this.filter()];
    const rows = this.rows().filter((r) => !allowed || allowed.includes(r.item.eventType));
    const groups: TimelineGroup[] = [];

    for (const row of rows) {
      const label = row.at
        ? row.at.toLocaleDateString(environment.locale, { month: 'long', year: 'numeric' })
        : 'Unknown date';

      let group = groups.at(-1);
      if (!group || group.label !== label) {
        group = { label, rows: [] };
        groups.push(group);
      }
      group.rows.push(row);
    }

    return groups;
  }

  // #endregion
}
