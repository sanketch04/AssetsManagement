import { AssetHistoryDto, AssetStatus } from '../../../core/models';
import { parseUtc } from '../../utils/date.util';
import { LifecycleSegment, LifecycleStats, OpenSegment } from './timeline.config';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function formatDuration(ms: number): string {
  if (ms < MINUTE) {
    return '<1m';
  }
  if (ms < HOUR) {
    return `${Math.floor(ms / MINUTE)}m`;
  }
  if (ms < DAY) {
    return `${Math.floor(ms / HOUR)}h`;
  }

  const days = Math.floor(ms / DAY);
  if (days < 90) {
    return `${days}d`;
  }

  const months = Math.floor(days / 30);
  if (months < 24) {
    return `${months} mo`;
  }
  return `${(days / 365).toFixed(1)} yr`;
}

export function relativeTime(at: Date | null, now: Date): string {
  if (!at) {
    return '';
  }

  const diff = now.getTime() - at.getTime();
  if (diff < MINUTE) {
    return 'Just now';
  }
  if (diff < HOUR) {
    return `${Math.floor(diff / MINUTE)} min ago`;
  }
  if (diff < DAY) {
    return `${Math.floor(diff / HOUR)} h ago`;
  }

  const days = Math.floor(diff / DAY);
  if (days < 30) {
    return days === 1 ? '1 day ago' : `${days} days ago`;
  }

  const months = Math.floor(days / 30);
  if (months < 12) {
    return months === 1 ? '1 month ago' : `${months} months ago`;
  }

  const years = Math.floor(days / 365);
  return years === 1 ? '1 year ago' : `${years} years ago`;
}

export function initials(name: string | null): string {
  if (!name) {
    return '?';
  }

  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? '') : '';
  return (first + last).toUpperCase();
}

export function sortAscending(items: readonly AssetHistoryDto[]): AssetHistoryDto[] {
  return [...items].sort((a, b) => {
    const byTime = timeOf(a) - timeOf(b);
    return byTime !== 0 ? byTime : a.id - b.id;
  });
}

function timeOf(item: AssetHistoryDto): number {
  return parseUtc(item.eventOn)?.getTime() ?? 0;
}

/**
 * Turns the event list (oldest first) into consecutive state periods.
 * The last period runs until "now" and takes the asset's real current status when known.
 */
export function buildSegments(
  eventsAscending: readonly AssetHistoryDto[],
  currentStatus: AssetStatus | null,
  now: Date,
): LifecycleSegment[] {
  const segments: LifecycleSegment[] = [];
  let open: OpenSegment | null = null;

  for (const event of eventsAscending) {
    const at = parseUtc(event.eventOn);
    const next = stateAfter(event);
    if (!at || !next) {
      continue;
    }

    if (open && open.status === next.status && open.holder === next.holder) {
      continue;
    }

    if (open) {
      pushSegment(segments, open, at, event.eventOn, false);
    }
    open = { status: next.status, holder: next.holder, startRaw: event.eventOn, start: at };
  }

  if (open) {
    pushSegment(segments, open, now, null, true);
  }

  applyCurrentStatus(segments, currentStatus);
  applyWeights(segments);
  return segments;
}

export function computeStats(
  eventsAscending: readonly AssetHistoryDto[],
  segments: readonly LifecycleSegment[],
  now: Date,
): LifecycleStats {
  const firstEvent = eventsAscending.at(0);
  const start = firstEvent ? parseUtc(firstEvent.eventOn) : null;
  const ageMs = start ? Math.max(0, now.getTime() - start.getTime()) : 0;

  const totalMs = segments.reduce((sum, s) => sum + s.durationMs, 0);
  const inUseMs = segments
    .filter((s) => s.status === 'Assigned')
    .reduce((sum, s) => sum + s.durationMs, 0);

  return {
    inService: formatDuration(ageMs),
    timesAssigned: eventsAscending.filter((e) => e.eventType === 'Assigned').length,
    utilizationPercent: totalMs > 0 ? Math.round((inUseMs / totalMs) * 100) : 0,
    damageReports: eventsAscending.filter((e) => e.eventType === 'DamageReported').length,
  };
}

function stateAfter(event: AssetHistoryDto): { status: AssetStatus; holder: string | null } | null {
  switch (event.eventType) {
    case 'Created':
    case 'Collected':
    case 'Repaired':
      return { status: 'Available', holder: null };
    case 'Assigned':
      return { status: 'Assigned', holder: event.employeeName };
    case 'SentToRepair':
    case 'DamageReported':
      return { status: 'UnderRepair', holder: null };
    case 'Retired':
      return { status: 'Retired', holder: null };
    default:
      return null;
  }
}

function pushSegment(
  segments: LifecycleSegment[],
  open: OpenSegment,
  end: Date,
  endRaw: string | null,
  isLast: boolean,
): void {
  const durationMs = Math.max(0, end.getTime() - open.start.getTime());

  // "Collected" and "DamageReported" are written in the same moment, which would leave a
  // zero-length sliver, so empty periods are dropped unless it is the running one.
  if (durationMs === 0 && !isLast) {
    return;
  }

  segments.push({
    status: open.status,
    holder: open.holder,
    startRaw: open.startRaw,
    endRaw,
    durationMs,
    duration: formatDuration(durationMs),
    weight: 1,
  });
}

function applyCurrentStatus(segments: LifecycleSegment[], currentStatus: AssetStatus | null): void {
  const last = segments.at(-1);
  if (!last || !currentStatus || last.status === currentStatus) {
    return;
  }

  last.status = currentStatus;
  if (currentStatus !== 'Assigned') {
    last.holder = null;
  }
}

function applyWeights(segments: LifecycleSegment[]): void {
  const total = segments.reduce((sum, s) => sum + s.durationMs, 0);
  const floor = total * 0.05;

  for (const segment of segments) {
    segment.weight = total > 0 ? Math.max(segment.durationMs, floor) : 1;
  }
}
