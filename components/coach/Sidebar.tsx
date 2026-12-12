"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";

import { logoutCoach } from "@/app/(auth)/coach/login/actions";
import { cn } from "@/lib/utils";
import { coachNavItems, isCoachNavActive } from "@/components/coach/nav-config";
import { BrandLogo } from "@/components/common/brand-logo";

export default function Sidebar({
  isAdmin = false,
  coachName,
}: {
  isAdmin?: boolean;
  coachName?: string;
}) {
  const pathname = usePathname();
  const visibleItems = coachNavItems.filter(
    (item) => !item.adminOnly || isAdmin,
  );

  return (
    <aside className="flex h-full min-h-screen w-72 flex-col bg-slate-900 text-white">
      <div className="border-b border-slate-800 px-6 py-6">
        <BrandLogo
          variant="dark"
          size="md"
          subtitle={coachName ? `أهلاً، ${coachName}` : "لوحة تحكم المدرب"}
        />
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = isCoachNavActive(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition",
                active
                  ? "bg-emerald-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.title}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-slate-800 p-4">
        <form action={logoutCoach}>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-800 px-4 py-2.5 text-xs font-bold text-slate-300 transition hover:bg-red-600/20 hover:text-red-300"
          >
            <LogOut className="h-4 w-4" />
            تسجيل الخروج
          </button>
        </form>
        <p className="text-center text-xs text-slate-500">
          Ahmed Samra Tennis
        </p>
      </div>
    </aside>
  );
}
