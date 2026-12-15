import {
  AlertTriangle,
  Archive,
  ArrowRightLeft,
  CheckCircle2,
  LucideIconData,
  Pencil,
  PlusCircle,
  RefreshCw,
  UserCheck,
  Wrench,
} from 'lucide-angular';
import { AssetHistoryDto, AssetHistoryEventType, AssetStatus } from '../../../core/models';

export type TimelineFilter = 'all' | 'assignments' | 'repairs' | 'damage';

export interface EventStyle {
  icon: LucideIconData;
  label: string;
  bubble: string;
  chip: string;
  card: string;
}

export interface StateStyle {
  label: string;
  bar: string;
  dot: string;
}

export interface TimelineRow {
  item: AssetHistoryDto;
  style: EventStyle;
  at: Date | null;
  relative: string;
  heldFor: string | null;
  performerInitials: string;
  isLatest: boolean;
}

export interface TimelineGroup {
  label: string;
  rows: TimelineRow[];
}

export interface LifecycleSegment {
  status: AssetStatus;
  holder: string | null;
  startRaw: string;
  /** null means the segment is still running (current state). */
  endRaw: string | null;
  durationMs: number;
  duration: string;
  /** flex-grow weight so very short segments stay visible in the bar. */
  weight: number;
}

export interface LifecycleStats {
  inService: string;
  timesAssigned: number;
  utilizationPercent: number;
  damageReports: number;
}

export interface OpenSegment {
  status: AssetStatus;
  holder: string | null;
  startRaw: string;
  start: Date;
}

const CARD_DEFAULT = 'border-slate-200 bg-white';
const CARD_DAMAGE = 'border-red-200 bg-red-50/40';

export const EVENT_STYLES: Record<AssetHistoryEventType, EventStyle> = {
  Created: { icon: PlusCircle, label: 'Created', bubble: 'bg-indigo-600 text-white', chip: 'bg-indigo-50 text-indigo-700', card: CARD_DEFAULT },
  Updated: { icon: Pencil, label: 'Updated', bubble: 'bg-slate-500 text-white', chip: 'bg-slate-100 text-slate-700', card: CARD_DEFAULT },
  Assigned: { icon: UserCheck, label: 'Assigned', bubble: 'bg-blue-600 text-white', chip: 'bg-blue-50 text-blue-700', card: CARD_DEFAULT },
  Collected: { icon: ArrowRightLeft, label: 'Collected', bubble: 'bg-emerald-600 text-white', chip: 'bg-emerald-50 text-emerald-700', card: CARD_DEFAULT },
  DamageReported: { icon: AlertTriangle, label: 'Damage reported', bubble: 'bg-red-600 text-white', chip: 'bg-red-100 text-red-700', card: CARD_DAMAGE },
  SentToRepair: { icon: Wrench, label: 'Sent to repair', bubble: 'bg-amber-500 text-white', chip: 'bg-amber-50 text-amber-800', card: CARD_DEFAULT },
  Repaired: { icon: CheckCircle2, label: 'Repaired', bubble: 'bg-emerald-600 text-white', chip: 'bg-emerald-50 text-emerald-700', card: CARD_DEFAULT },
  Retired: { icon: Archive, label: 'Retired', bubble: 'bg-slate-600 text-white', chip: 'bg-slate-100 text-slate-700', card: CARD_DEFAULT },
  StatusChanged: { icon: RefreshCw, label: 'Status changed', bubble: 'bg-slate-500 text-white', chip: 'bg-slate-100 text-slate-700', card: CARD_DEFAULT },
};

export const STATE_STYLES: Record<AssetStatus, StateStyle> = {
  Available: { label: 'Available', bar: 'bg-emerald-600 text-white', dot: 'bg-emerald-600' },
  Assigned: { label: 'Assigned', bar: 'bg-blue-600 text-white', dot: 'bg-blue-600' },
  UnderRepair: { label: 'Under repair', bar: 'bg-amber-400 text-amber-950', dot: 'bg-amber-400' },
  Retired: { label: 'Retired', bar: 'bg-slate-500 text-white', dot: 'bg-slate-500' },
};

export const STATE_ORDER: AssetStatus[] = ['Available', 'Assigned', 'UnderRepair', 'Retired'];

export const FILTER_TYPES: Record<TimelineFilter, AssetHistoryEventType[] | null> = {
  all: null,
  assignments: ['Assigned', 'Collected'],
  repairs: ['SentToRepair', 'Repaired'],
  damage: ['DamageReported'],
};

export const FILTERS: { key: TimelineFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'assignments', label: 'Assignments' },
  { key: 'repairs', label: 'Repairs' },
  { key: 'damage', label: 'Damage' },
];
