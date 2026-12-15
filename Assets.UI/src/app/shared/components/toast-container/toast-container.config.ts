import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  LucideIconData,
} from 'lucide-angular';
import { ToastType } from '../../../core/services/toast.service';

export const TOAST_STYLES: Record<
  ToastType,
  { container: string; iconColor: string; icon: LucideIconData }
> = {
  success: {
    container: 'border-emerald-200 bg-white text-slate-800',
    iconColor: 'text-emerald-600',
    icon: CheckCircle2,
  },
  error: {
    container: 'border-red-200 bg-white text-slate-800',
    iconColor: 'text-red-600',
    icon: AlertCircle,
  },
  warning: {
    container: 'border-amber-200 bg-white text-slate-800',
    iconColor: 'text-amber-600',
    icon: AlertTriangle,
  },
  info: {
    container: 'border-indigo-200 bg-white text-slate-800',
    iconColor: 'text-indigo-600',
    icon: Info,
  },
};
