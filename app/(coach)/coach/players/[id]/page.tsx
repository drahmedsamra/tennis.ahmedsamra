import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  ExternalLink,
  FilePlus,
  FileText,
  Pencil,
  Phone,
  Shield,
  User,
} from "lucide-react";

import PackagesManager from "@/components/coach/PackagesManager";
import ToggleReportPaidButton from "@/components/coach/ToggleReportPaidButton";
import DeleteReportButton from "@/components/coach/DeleteReportButton";
import DeletePlayerButton from "@/components/coach/DeletePlayerButton";
import { canManageReport, requireCoach } from "@/lib/coach-auth";
import { createClient } from "@/lib/supabase/server";
import { getPackages } from "@/services/packages";
import { getPlayerById } from "@/services/players";
import type { Report } from "@/types/reports";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

async function getPlayerReports(playerId: string): Promise<Report[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("player_reports")
    .select("*")
    .eq("player_id", playerId)
    .order("report_date", { ascending: false });
  return (data ?? []) as Report[];
}

export default async function PlayerPage({ params }: Props) {
  const { id } = await params;

  const [coach, player, packages, reports] = await Promise.all([
    requireCoach(),
    getPlayerById(id),
    getPackages(id),
    getPlayerReports(id),
  ]);

  const displayName = player.preferred_name_ar || player.full_name_ar;
  const age =
    player.birth_year && new Date().getFullYear() - player.birth_year > 3
      ? new Date().getFullYear() - player.birth_year
      : null;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        href="/coach/players"
        className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 hover:text-emerald-900"
      >
        <ArrowRight className="h-4 w-4" />
        العودة لقائمة اللاعبين
      </Link>

      {/* Player Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 font-mono text-sm font-black text-white shadow-sm">
            {player.player_code}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">
                {displayName}
              </h1>
              {player.primary_club ? (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  {player.primary_club}
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-slate-500">
              {player.full_name_ar !== displayName ? `${player.full_name_ar} · ` : ""}
              {player.birth_year ? `مواليد ${player.birth_year}` : ""}
              {age ? ` (${age} سنة)` : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/coach/reports/new?playerId=${player.id}`}
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <FilePlus className="h-4 w-4" />
            تقرير / سيشن جديد
          </Link>
          <Link
            href={`/coach/players/${player.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
          >
            <Pencil className="h-4 w-4" />
            تعديل
          </Link>
          <Link
            href={`/player/${player.player_code}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-emerald-200 hover:text-emerald-700"
          >
            <ExternalLink className="h-4 w-4" />
            بوابة اللاعب
          </Link>
          {coach.role === "admin" && (
            <DeletePlayerButton
              playerId={player.id}
              playerName={displayName}
              redirectTo="/coach/players"
              label="حذف"
              className="inline-flex items-center gap-1.5 rounded-2xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
            />
          )}
        </div>
      </header>

      {/* Player Info Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
            <User className="h-4 w-4 text-emerald-600" />
            البيانات الفنية والشخصية
          </h2>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <InfoItem label="الكود" value={player.player_code} mono />
            <InfoItem label="النوع" value={player.gender} />
            <InfoItem label="اليد المفضلة" value={player.dominant_hand} />
            <InfoItem label="العين المسيطرة" value={player.dominant_eye} />
            <InfoItem label="النادي" value={player.primary_club} />
            <InfoItem label="المدرب الخاص" value={player.private_coach} />
            <InfoItem
              label="سعر السيشن الافتراضي"
              value={player.session_price != null ? `${player.session_price} ج` : null}
            />
          </dl>
        </section>

        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
            <Phone className="h-4 w-4 text-emerald-600" />
            ولي الأمر والملاحظات
          </h2>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <InfoItem label="ولي الأمر" value={player.parent_name} />
            <InfoItem label="رقم الهاتف" value={player.parent_phone} mono />
            <InfoItem
              label="رقم قيد الاتحاد"
              value={
                player.egypt_tennis_id ? String(player.egypt_tennis_id) : null
              }
              mono
            />
            <InfoItem label="الحالة" value={player.active ? "نشط" : "غير نشط"} />
          </dl>
          {player.notes ? (
            <div className="mt-4 rounded-2xl bg-slate-50 p-3.5 text-sm text-slate-700">
              <span className="mb-1 flex items-center gap-1 text-xs font-bold text-slate-500">
                <Shield className="h-3.5 w-3.5" />
                ملاحظات
              </span>
              {player.notes}
            </div>
          ) : null}
        </section>
      </div>

      {/* Packages Manager */}
      <PackagesManager
        playerId={player.id}
        packages={packages}
        isAdmin={coach.role === "admin"}
      />

      {/* Player Reports & Sessions */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">
              تقارير وسيشنز اللاعب ({reports.length})
            </h2>
          </div>
          <Link
            href={`/coach/reports/new?playerId=${player.id}`}
            className="text-xs font-bold text-emerald-700 hover:underline"
          >
            + إضافة تقرير جديد
          </Link>
        </div>

        {reports.length === 0 ? (
          <p className="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500">
            لا توجد تقارير أو سيشنز مسجلة لهذا اللاعب حتى الآن.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {reports.map((report) => (
              <div
                key={report.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/coach/reports/${report.id}`}
                      className="font-bold text-slate-900 hover:text-emerald-700"
                    >
                      {report.title}
                    </Link>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        report.is_published
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {report.is_published ? "منشور" : "مسودة"}
                    </span>
                    {report.is_observation ? (
                      <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-[11px] font-bold text-purple-700">
                        مشاهدة
                      </span>
                    ) : null}
                    {report.package_id ? (
                      <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-700">
                        ضمن باكدج{report.sessions_count > 1 ? ` · ${report.sessions_count} سيشن` : ""}
                      </span>
                    ) : report.price != null ? (
                      canManageReport(coach, report.author_username) ? (
                        <ToggleReportPaidButton
                          reportId={report.id}
                          playerId={player.id}
                          price={report.price}
                          isPaid={Boolean(report.is_paid)}
                          sessionsCount={report.sessions_count ?? 1}
                        />
                      ) : (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            report.is_paid
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {report.price} ج · {report.is_paid ? "مدفوع" : "غير مدفوع"}
                        </span>
                      )
                    ) : null}
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {report.report_date || "—"}
                    </span>
                    {report.author_username ? (
                      <span className="font-mono text-[11px] text-slate-400">
                        @{report.author_username}
                      </span>
                    ) : null}
                    {report.report_type ? <span>{report.report_type}</span> : null}
                    {report.overall_rating ? (
                      <span className="font-bold text-emerald-700">
                        التقييم: {report.overall_rating}/10
                      </span>
                    ) : null}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/coach/reports/${report.id}`}
                    className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-emerald-600 hover:text-white"
                  >
                    عرض
                  </Link>
                  {canManageReport(coach, report.author_username) && (
                    <>
                      <Link
                        href={`/coach/reports/${report.id}/edit`}
                        className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        تعديل
                      </Link>
                      <DeleteReportButton
                        reportId={report.id}
                        playerId={player.id}
                      />
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function InfoItem({
  label,
  value,
  mono = false,
}: {
  label: string;
  value?: string | null;
  mono?: boolean;
}) {
  return (
    <div>
      <dt className="text-xs text-slate-400">{label}</dt>
      <dd
        className={`mt-0.5 font-semibold text-slate-800 ${
          mono ? "font-mono" : ""
        }`}
      >
        {value || "—"}
      </dd>
    </div>
  );
}
