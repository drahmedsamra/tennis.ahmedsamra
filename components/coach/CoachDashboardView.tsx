import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  ChevronLeft,
  FilePlus,
  FileText,
  LogOut,
  Plus,
  UserPlus,
  Users,
  Video,
} from "lucide-react";

import { logoutCoach } from "@/app/(auth)/coach/login/actions";
import type { CoachDashboardData } from "@/services/dashboard";

type CoachDashboardViewProps = {
  data: CoachDashboardData;
};

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("ar-EG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function playerAge(birthYear: number | null) {
  if (!birthYear) return null;
  const age = new Date().getFullYear() - birthYear;
  if (age < 4 || age > 80) return null;
  return age;
}

export default function CoachDashboardView({
  data,
}: CoachDashboardViewProps) {
  const { stats, recentPlayers, recentReports, recentRegistrations, error } =
    data;

  const statCards = [
    {
      label: "طلبات التسجيل",
      value: stats.registrations,
      hint:
        stats.pendingRegistrations > 0
          ? `${stats.pendingRegistrations} في انتظار المراجعة`
          : "تمت مراجعة الكل",
      href: "/coach/registrations",
      icon: UserPlus,
      highlight: stats.pendingRegistrations > 0,
    },
    {
      label: "اللاعبون",
      value: stats.players,
      hint:
        stats.players > 0
          ? `${stats.activePlayers} لاعب نشط`
          : "لا يوجد لاعبون بعد",
      href: "/coach/players",
      icon: Users,
      highlight: false,
    },
    {
      label: "التقارير والسيشنز",
      value: stats.reports,
      hint:
        stats.reports > 0
          ? `${stats.publishedReports} منشور للاعبين`
          : "لا توجد تقارير بعد",
      href: "/coach/reports",
      icon: FileText,
      highlight: false,
    },
    {
      label: "فيديوهات التحليل",
      value: stats.videos,
      hint: stats.videos > 0 ? "مرتبطة بالتقارير" : "لا توجد فيديوهات",
      href: "/coach/videos",
      icon: Video,
      highlight: false,
    },
  ];

  const quickActions = [
    {
      href: "/coach/reports/new",
      label: "إضافة تقرير / سيشن",
      icon: FilePlus,
      primary: true,
    },
    {
      href: "/coach/players/new",
      label: "إضافة لاعب جديد",
      icon: Plus,
    },
    {
      href: "/coach/players",
      label: "إدارة اللاعبين والباكدجات",
      icon: Users,
    },
    {
      href: "/coach/reports",
      label: "كل التقارير",
      icon: FileText,
    },
    {
      href: "/coach/registrations",
      label: "طلبات التسجيل",
      icon: UserPlus,
    },
    {
      href: "/coach/videos",
      label: "مكتبة الفيديوهات",
      icon: Video,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white px-5 py-5 shadow-sm sm:px-7">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-base font-black text-white shadow-sm">
            AS
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-emerald-700">
              لوحة تحكم الأكاديمية
            </p>
            <h1 className="truncate text-xl font-black text-slate-900 sm:text-2xl">
              أهلاً بك، كابتن أحمد سمرة
            </h1>
            <p className="text-sm text-slate-500">
              إدارة اللاعبين، الباكدجات، التقارير الفنية، والفيديوهات من مكان واحد.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/coach/reports/new"
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <FilePlus className="h-4 w-4" />
            تقرير / سيشن جديد
          </Link>
          <form action={logoutCoach} className="lg:hidden">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-4 w-4" />
              خروج
            </button>
          </form>
        </div>
      </header>

      {error ? (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>تعذر تحميل بعض بيانات لوحة التحكم، قد تظهر البيانات المحفوظة فقط.</p>
        </div>
      ) : null}

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className={`group rounded-2xl border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${
                card.highlight
                  ? "border-amber-300 bg-amber-50/40 hover:border-amber-400"
                  : "border-slate-200/80 hover:border-emerald-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition group-hover:bg-emerald-50 group-hover:text-emerald-700">
                  <Icon className="h-4 w-4" />
                </span>
                {card.highlight ? (
                  <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    جديد
                  </span>
                ) : null}
              </div>
              <p className="mt-3 text-xs font-semibold text-slate-500 sm:text-sm">
                {card.label}
              </p>
              <p className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                {card.value}
              </p>
              <p className="mt-1 hidden text-xs text-slate-400 sm:block">
                {card.hint}
              </p>
            </Link>
          );
        })}
      </section>

      <section>
        <h2 className="mb-3 text-sm font-bold text-slate-700">
          إجراءات سريعة
        </h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className={
                  action.primary
                    ? "flex items-center gap-2 rounded-2xl bg-emerald-600 px-3.5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
                    : "flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50/40 hover:text-emerald-800"
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{action.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {recentRegistrations && recentRegistrations.length > 0 ? (
        <section className="rounded-2xl border border-amber-300 bg-gradient-to-l from-amber-50/80 via-white to-amber-50/30 p-4 shadow-sm sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="size-2.5 animate-ping rounded-full bg-amber-500" />
              <h2 className="text-sm font-bold text-slate-900">
                أحدث طلبات التسجيل الجديدة
              </h2>
            </div>
            <Link
              href="/coach/registrations"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
            >
              عرض الكل ({stats.registrations})
              <ChevronLeft className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {recentRegistrations.slice(0, 3).map((reg) => (
              <div
                key={reg.id}
                className="flex items-center justify-between rounded-xl border border-slate-200/90 bg-white p-3 shadow-xs"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {reg.player_name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {reg.age} سنة · {reg.mobile_number}
                  </p>
                </div>
                <Link
                  href="/coach/registrations"
                  className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                >
                  مراجعة
                </Link>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">
              أحدث اللاعبين
            </h2>
            <Link
              href="/coach/players"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
            >
              عرض الكل
              <ChevronLeft className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentPlayers.length === 0 ? (
            <EmptyState
              title="لا يوجد لاعبون بعد"
              description="أضف أول لاعب للبدء في إنشاء التقارير والباكدجات."
              href="/coach/players/new"
              action="إضافة لاعب"
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentPlayers.map((player) => {
                const age = playerAge(player.birth_year);

                return (
                  <li
                    key={player.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 font-mono text-xs font-bold text-emerald-800">
                        {player.player_code}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-bold text-slate-900">
                          {player.name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {age ? `${age} سنة` : "—"}
                          {player.last_report_date
                            ? ` · آخر تقرير ${formatDate(player.last_report_date)}`
                            : " · لا توجد تقارير"}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/coach/players/${player.id}`}
                      className="shrink-0 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-emerald-600 hover:text-white"
                    >
                      الملف
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">
              أحدث التقارير والسيشنز
            </h2>
            <Link
              href="/coach/reports"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
            >
              عرض الكل
              <ChevronLeft className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentReports.length === 0 ? (
            <EmptyState
              title="لا توجد تقارير بعد"
              description="أنشئ أول تقرير فني أو سيشن لأحد اللاعبين."
              href="/coach/reports/new"
              action="إنشاء تقرير"
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentReports.map((report) => (
                <li
                  key={report.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">
                      {report.title}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">
                        {report.player_name || report.player_code || "لاعب"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3 w-3" />
                        {formatDate(report.report_date)}
                      </span>
                      {report.report_type ? (
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px]">
                          {report.report_type}
                        </span>
                      ) : null}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          report.is_published
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {report.is_published ? "منشور" : "مسودة"}
                      </span>
                    </p>
                  </div>
                  <Link
                    href={`/coach/reports/${report.id}`}
                    className="shrink-0 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-emerald-600 hover:text-white"
                  >
                    عرض
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <Video className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">مكتبة الفيديوهات</h2>
            <p className="text-xs text-slate-500">
              {stats.videos > 0
                ? `${stats.videos} فيديو تحليل مرتبط بتقارير اللاعبين.`
                : "ستظهر فيديوهات التحليل هنا بمجرد إضافتها للتقارير."}
            </p>
          </div>
        </div>
        <Link
          href="/coach/videos"
          className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"
        >
          فتح المكتبة
        </Link>
      </section>
    </div>
  );
}

function EmptyState({
  title,
  description,
  href,
  action,
}: {
  title: string;
  description: string;
  href: string;
  action: string;
}) {
  return (
    <div className="rounded-2xl bg-slate-50 px-4 py-6 text-center">
      <p className="font-bold text-slate-800">{title}</p>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
      <Link
        href={href}
        className="mt-3 inline-flex text-xs font-bold text-emerald-700 hover:underline"
      >
        {action}
      </Link>
    </div>
  );
}
