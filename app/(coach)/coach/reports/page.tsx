import Link from "next/link";
import { FilePlus, FileText } from "lucide-react";

import { requireCoach } from "@/lib/coach-auth";
import { getReports } from "@/services/reports";
import ReportsTable from "@/components/coach/ReportsTable";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const [coach, reports] = await Promise.all([requireCoach(), getReports()]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white px-5 py-5 shadow-sm sm:px-7">
        <div className="flex items-center gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <FileText className="h-6 w-6" />
          </span>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-black text-slate-900">
                التقارير والسيشنز
              </h1>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                {reports.length}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-slate-500">
              متابعة التقارير الفنية، السيشنز، حالة النشر، والتكلفة والمدفوعات.
            </p>
          </div>
        </div>

        <Link
          href="/coach/reports/new"
          className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
        >
          <FilePlus className="h-4 w-4" />
          إضافة تقرير / سيشن
        </Link>
      </header>

      <ReportsTable
        reports={reports}
        currentCoach={{ role: coach.role, username: coach.username }}
      />
    </div>
  );
}
