"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, Eye, FileText, Pencil, Search } from "lucide-react";

import ToggleReportPaidButton from "@/components/coach/ToggleReportPaidButton";
import DeleteReportButton from "@/components/coach/DeleteReportButton";

type ReportRow = {
  id: string;
  title: string;
  report_date: string | null;
  report_type: string | null;
  overall_rating: number | null;
  is_published: boolean;
  price?: number | null;
  is_paid?: boolean;
  package_id?: string | null;
  sessions_count?: number | null;
  is_observation?: boolean;
  author_name?: string | null;
  author_username?: string | null;
  players: {
    id?: string;
    player_code: string;
    preferred_name_ar: string;
  } | null;
};

type FilterKey = "all" | "package" | "unpaid" | "draft";

type CurrentCoach = {
  role: "admin" | "coach";
  username: string;
};

export default function ReportsTable({
  reports,
  currentCoach,
}: {
  reports: ReportRow[];
  currentCoach: CurrentCoach;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");

  const canEditReport = (r: ReportRow) =>
    currentCoach.role === "admin" ||
    (r.author_username != null &&
      r.author_username.toLowerCase() === currentCoach.username.toLowerCase());

  const counts = useMemo(() => {
    const unpaid = reports.filter(
      (r) => !r.package_id && r.price != null && r.price > 0 && !r.is_paid,
    ).length;
    const inPackage = reports.filter((r) => Boolean(r.package_id)).length;
    const draft = reports.filter((r) => !r.is_published).length;
    return { all: reports.length, package: inPackage, unpaid, draft };
  }, [reports]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports.filter((r) => {
      if (filter === "package" && !r.package_id) return false;
      if (
        filter === "unpaid" &&
        (r.package_id || r.price == null || r.price <= 0 || r.is_paid)
      ) {
        return false;
      }
      if (filter === "draft" && r.is_published) return false;
      if (!q) return true;
      return [
        r.title,
        r.report_type ?? "",
        r.players?.preferred_name_ar ?? "",
        r.players?.player_code ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [reports, query, filter]);

  const tabs: { key: FilterKey; label: string; count: number }[] = [
    { key: "all", label: "الكل", count: counts.all },
    { key: "package", label: "ضمن باكدج", count: counts.package },
    { key: "unpaid", label: "غير مدفوع", count: counts.unpaid },
    { key: "draft", label: "مسودة", count: counts.draft },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بعنوان التقرير، اسم اللاعب، الكود، أو النوع..."
            className="w-full rounded-2xl border border-slate-200 bg-white py-3 pr-11 pl-4 text-sm text-slate-800 shadow-sm transition focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                filter === tab.key
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  filter === tab.key
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <FileText className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 font-bold text-slate-700">لا توجد تقارير مطابقة</p>
          <p className="mt-1 text-sm text-slate-500">
            غيّر فلتر البحث أو أضف تقريراً جديداً.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile cards */}
          <div className="grid gap-3 md:hidden">
            {filtered.map((report) => (
              <article
                key={report.id}
                className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-slate-900">
                      {report.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {report.players?.preferred_name_ar || "—"} (
                      <span className="font-mono">
                        {report.players?.player_code || "—"}
                      </span>
                      )
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      report.is_published
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {report.is_published ? "منشور" : "مسودة"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                    {report.report_date ?? "—"}
                  </span>
                  {report.report_type ? (
                    <span className="rounded-md bg-slate-100 px-2 py-0.5">
                      {report.report_type}
                    </span>
                  ) : null}
                  {report.overall_rating ? (
                    <span className="font-bold text-emerald-700">
                      {report.overall_rating}/10
                    </span>
                  ) : null}
                  {report.author_username ? (
                    <span className="font-mono text-[11px] text-slate-400">
                      @{report.author_username}
                    </span>
                  ) : null}
                  <BillingBadge report={report} canToggle={canEditReport(report)} />
                </div>

                <div className="flex items-center gap-2 border-t border-slate-100 pt-3">
                  <Link
                    href={`/coach/reports/${report.id}`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    عرض
                  </Link>
                  {canEditReport(report) && (
                    <>
                      <Link
                        href={`/coach/reports/${report.id}/edit`}
                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        تعديل
                      </Link>
                      <DeleteReportButton
                        reportId={report.id}
                        playerId={report.players?.id}
                      />
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm md:block">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-bold text-slate-500">
                <tr>
                  <th className="px-4 py-4 text-right">اللاعب</th>
                  <th className="px-4 py-4 text-right">العنوان والنوع</th>
                  <th className="px-4 py-4 text-right">الكاتب</th>
                  <th className="px-4 py-4 text-right">التاريخ</th>
                  <th className="px-4 py-4 text-center">التقييم</th>
                  <th className="px-4 py-4 text-center">الحالة</th>
                  <th className="px-4 py-4 text-right">التكلفة / الدفع</th>
                  <th className="px-4 py-4 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((report) => (
                  <tr
                    key={report.id}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="px-4 py-4">
                      {report.players ? (
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold text-emerald-700">
                            {report.players.player_code}
                          </span>
                          <span className="font-semibold text-slate-800">
                            {report.players.preferred_name_ar}
                          </span>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <Link
                        href={`/coach/reports/${report.id}`}
                        className="font-bold text-slate-900 hover:text-emerald-700"
                      >
                        {report.title}
                      </Link>
                      {report.report_type ? (
                        <p className="mt-0.5 text-xs text-slate-400">
                          {report.report_type}
                          {report.is_observation ? " · مشاهدة" : ""}
                        </p>
                      ) : report.is_observation ? (
                        <p className="mt-0.5 text-xs text-sky-600 font-semibold">
                          مشاهدة
                        </p>
                      ) : null}
                    </td>

                    <td className="px-4 py-4">
                      <span className="text-xs font-semibold text-slate-700">
                        {report.author_name || "—"}
                      </span>
                      {report.author_username ? (
                        <p className="font-mono text-[11px] text-slate-400">
                          @{report.author_username}
                        </p>
                      ) : null}
                    </td>

                    <td className="px-4 py-4 text-xs text-slate-600">
                      {report.report_date ?? "—"}
                    </td>

                    <td className="px-4 py-4 text-center">
                      {report.overall_rating != null ? (
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800">
                          {report.overall_rating}/10
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>

                    <td className="px-4 py-4 text-center">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                          report.is_published
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {report.is_published ? "منشور" : "مسودة"}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <BillingBadge report={report} canToggle={canEditReport(report)} />
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <Link
                          href={`/coach/reports/${report.id}`}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          عرض
                        </Link>
                        {canEditReport(report) && (
                          <>
                            <Link
                              href={`/coach/reports/${report.id}/edit`}
                              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              تعديل
                            </Link>
                            <DeleteReportButton
                              reportId={report.id}
                              playerId={report.players?.id}
                            />
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function BillingBadge({
  report,
  canToggle = true,
}: {
  report: ReportRow;
  canToggle?: boolean;
}) {
  const count = report.sessions_count ?? 1;
  const countSuffix = count > 1 ? ` · ${count} سيشن` : "";

  if (report.package_id) {
    return (
      <span className="inline-block rounded-full bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700">
        ضمن باكدج{countSuffix}
      </span>
    );
  }
  if (report.price == null) {
    return count > 1 ? (
      <span className="text-xs font-semibold text-slate-500">{count} سيشن</span>
    ) : (
      <span className="text-xs text-slate-300">—</span>
    );
  }
  if (!canToggle) {
    return (
      <span
        className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${
          report.is_paid
            ? "bg-emerald-50 text-emerald-700"
            : "bg-red-50 text-red-700"
        }`}
      >
        {report.price} ج · {report.is_paid ? "مدفوع" : "غير مدفوع"}
        {countSuffix}
      </span>
    );
  }
  return (
    <ToggleReportPaidButton
      reportId={report.id}
      playerId={report.players?.id}
      price={report.price}
      isPaid={Boolean(report.is_paid)}
      sessionsCount={count}
    />
  );
}
