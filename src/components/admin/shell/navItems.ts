import { CalendarCheck, CalendarDays, House, Image as ImageIcon, NotebookText, ReceiptText, Sun, Tag, type LucideIcon } from "lucide-react";

type NavItem = { href: string; label: string; icon: LucideIcon };

export const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "Today", icon: Sun },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/admin/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/admin/rates", label: "Prices", icon: Tag },
  { href: "/admin/content", label: "House info", icon: House },
  { href: "/admin/gallery", label: "Photos", icon: ImageIcon },
  { href: "/admin/ledger", label: "Ledger book", icon: NotebookText },
  { href: "/admin/receipts", label: "Receipts", icon: ReceiptText },
];

export const PHONE_TABS = 4;

export const BOOKINGS_HREF = "/admin/bookings";

export function isActivePath(pathname: string, href: string): boolean {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}
