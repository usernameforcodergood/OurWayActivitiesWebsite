import {
  BarChart3,
  CalendarRange,
  ClipboardList,
  Image as ImageIcon,
  LayoutDashboard,
  Mail,
  Megaphone,
  Palette,
  Route,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";
import { t } from "../_lib/strings";

/** Sidebar badge counts: what still waits for a first reply. Filled by getNavCounts(). */
export type NavCounts = { bookings: number; privateRequests: number; messages: number };

export type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean; count?: keyof NavCounts };

/** The admin's pages, grouped as in the sidebar. The command palette searches the same list. */
export const NAV_GROUPS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: t.nav.groups.overview,
    items: [
      { href: "/admin", label: t.nav.dashboard, icon: LayoutDashboard, exact: true },
      { href: "/admin/analytics", label: t.nav.analytics, icon: BarChart3 },
    ],
  },
  {
    label: t.nav.groups.bookings,
    items: [
      { href: "/admin/excursions", label: t.nav.excursions, icon: CalendarRange },
      { href: "/admin/bookings", label: t.nav.bookings, icon: ClipboardList, count: "bookings" },
      { href: "/admin/tailor-made", label: t.nav.privateRequests, icon: Users, count: "privateRequests" },
      { href: "/admin/messages", label: t.nav.messages, icon: Mail, count: "messages" },
    ],
  },
  {
    label: t.nav.groups.content,
    items: [
      { href: "/admin/journeys", label: t.nav.journeys, icon: Route },
      { href: "/admin/announcements", label: t.nav.announcements, icon: Megaphone },
      { href: "/admin/media", label: t.nav.media, icon: ImageIcon },
    ],
  },
  {
    label: t.nav.groups.system,
    items: [
      { href: "/admin/colours", label: t.nav.colours, icon: Palette }, // Colour Studio (temporary)
      { href: "/admin/settings", label: t.nav.settings, icon: Settings },
    ],
  },
];

export function isActive(pathname: string, { href, exact }: NavItem): boolean {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

/** Two letters for the avatar, from the part of the email before "@". */
export function initials(email: string): string {
  const name = email.split("@")[0] ?? "";
  const parts = name.split(/[._\-+]+/).filter(Boolean);
  const letters = parts.length > 1 ? `${parts[0][0]}${parts[1][0]}` : name.slice(0, 2);
  return letters.toUpperCase() || "OW";
}
