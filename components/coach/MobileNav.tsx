"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { coachNavItems, isCoachNavActive } from "@/components/coach/nav-config";

export default function MobileNav({
  isAdmin = false,
}: {
  isAdmin?: boolean;
}) {
  const pathname = usePathname();
  const visibleItems = coachNavItems.filter(
    (item) => !item.adminOnly || isAdmin,
  );

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden">
      <ul className="mx-auto flex max-w-lg items-center justify-around overflow-x-auto px-1 pb-[env(safe-area-inset-bottom)]">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = isCoachNavActive(pathname, item.href);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 py-2 text-[10px] font-medium leading-none",
                  active ? "text-emerald-700 font-bold" : "text-slate-500",
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4",
                    active ? "text-emerald-700" : "text-slate-400",
                  )}
                />
                <span className="truncate">{item.shortTitle ?? item.title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
