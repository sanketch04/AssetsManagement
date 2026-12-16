import {
  ArrowLeftRight,
  Briefcase,
  Building2,
  FolderTree,
  LayoutDashboard,
  LucideIconData,
  Package,
  ShieldCheck,
  Users,
} from 'lucide-angular';
import { ASSET_SCOPE, AssetScope } from '../../core/models';

export interface NavItem {
  label: string;
  route: string;
  icon: LucideIconData;
  superAdminOnly?: boolean;
}

export interface ScopeOption {
  scope: AssetScope;
  label: string;
  subtitle: string;
  icon: LucideIconData;
}

export const SCOPE_OPTIONS: readonly ScopeOption[] = [
  {
    scope: ASSET_SCOPE.Company,
    label: 'Zest - Assets',
    subtitle: 'Company-owned inventory',
    icon: Building2,
  },
  {
    scope: ASSET_SCOPE.Client,
    label: 'Client - Assets',
    subtitle: 'Client-supplied devices',
    icon: Briefcase,
  },
];

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Dashboard', route: '/dashboard', icon: LayoutDashboard },
  { label: 'Assets', route: '/assets', icon: Package },
  { label: 'Assignments', route: '/assignments', icon: ArrowLeftRight },
  { label: 'Categories', route: '/categories', icon: FolderTree },
  { label: 'Employees', route: '/employees', icon: Users },
  { label: 'Users', route: '/users', icon: ShieldCheck, superAdminOnly: true },
];

export const CLIENT_NAV_ITEMS: readonly NavItem[] = [
  { label: 'Dashboard', route: '/dashboard', icon: LayoutDashboard },
  { label: 'Client assets', route: '/assets', icon: Package },
  { label: 'Assignments', route: '/assignments', icon: ArrowLeftRight },
  { label: 'Clients', route: '/clients', icon: Building2 },
  { label: 'Categories', route: '/categories', icon: FolderTree },
  { label: 'Employees', route: '/employees', icon: Users },
];
