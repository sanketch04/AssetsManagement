import {
  ArrowLeftRight,
  FolderTree,
  LayoutDashboard,
  LucideIconData,
  Package,
  ShieldCheck,
  Users,
} from 'lucide-angular';

export interface NavItem {
  label: string;
  route: string;
  icon: LucideIconData;
  superAdminOnly?: boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Dashboard', route: '/dashboard', icon: LayoutDashboard },
  { label: 'Assets', route: '/assets', icon: Package },
  { label: 'Assignments', route: '/assignments', icon: ArrowLeftRight },
  { label: 'Categories', route: '/categories', icon: FolderTree },
  { label: 'Employees', route: '/employees', icon: Users },
  { label: 'Users', route: '/users', icon: ShieldCheck, superAdminOnly: true },
];
