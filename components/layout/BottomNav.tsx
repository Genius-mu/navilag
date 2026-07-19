"use client";

/**
 * NaviLag — Mobile bottom navigation
 *
 * Mobile-only (md:hidden). The four pillars, always one tap away,
 * regardless of auth state — which the header can't do, since it hides
 * its links below md.
 *
 * Active state is matched by path prefix so nested routes stay lit:
 * /pyq/science and /pyq/course/phy104 both highlight "Papers".
 *
 * Sits above map controls (z-40) but below modals (z-100).
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Map as MapIcon, FileText, CalendarDays, Sparkles } from "lucide-react";

const ITEMS = [
  { href: "/map", label: "Map", icon: MapIcon },
  { href: "/pyq", label: "Papers", icon: FileText },
  { href: "/timetable", label: "Timetable", icon: CalendarDays },
  { href: "/freshers", label: "Freshers", icon: Sparkles },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border-default bg-bg-overlay/95 backdrop-blur-xl md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="flex items-stretch">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`
                  flex h-14 flex-col items-center justify-center gap-0.5 transition-colors
                  ${active ? "text-accent" : "text-text-muted hover:text-text-secondary"}
                `}
              >
                <Icon
                  className="h-[18px] w-[18px]"
                  strokeWidth={active ? 2.4 : 2}
                />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
