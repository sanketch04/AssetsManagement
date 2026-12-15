import {
  ClipboardList,
  FolderOpen,
  Inbox,
  LucideIconData,
  Package,
  Search,
  Users,
} from 'lucide-angular';

export type EmptyIconName = 'inbox' | 'search' | 'package' | 'users' | 'folder' | 'clipboard';

export const ICON_MAP: Record<EmptyIconName, LucideIconData> = {
  inbox: Inbox,
  search: Search,
  package: Package,
  users: Users,
  folder: FolderOpen,
  clipboard: ClipboardList,
};
