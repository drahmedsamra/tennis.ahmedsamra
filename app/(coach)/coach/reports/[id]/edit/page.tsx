import { redirect } from "next/navigation";

import ReportForm from "@/components/coach/ReportForm";
import { canManageReport, requireCoach } from "@/lib/coach-auth";
import { getReportById } from "@/services/reports";
import { getPlayers } from "@/services/players";
import { getPackages } from "@/services/packages";
import { getVideosByReportId } from "@/services/videos";
import { updateReport } from "../../actions";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditReportPage({ params }: Props) {
  const { id } = await params;

  const [coach, report, players, existingVideos, packages] = await Promise.all([
    requireCoach(),
    getReportById(id),
    getPlayers(),
    getVideosByReportId(id),
    getPackages(),
  ]);

  if (!canManageReport(coach, report?.author_username)) {
    redirect(`/coach/reports/${id}`);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 sm:text-4xl">
          تعديل التقرير الفني
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          تعديل تفاصيل التقرير والتقييم وفيديوهات التحليل الفني المرفقة
        </p>
      </div>

      <ReportForm
        report={report}
        players={players}
        packages={packages}
        initialVideos={existingVideos}
        action={updateReport.bind(null, id)}
      />
    </div>
  );
}
