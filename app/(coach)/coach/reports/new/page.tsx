import ReportForm from "@/components/coach/ReportForm";
import { requireCoach } from "@/lib/coach-auth";
import { saveReport } from "../actions";
import { getPlayers } from "@/services/players";
import { getPackages } from "@/services/packages";

export const dynamic = "force-dynamic";

export default async function NewReportPage({
  searchParams,
}: {
  searchParams: Promise<{ playerId?: string }>;
}) {
  const [coach, { playerId }, [players, packages]] = await Promise.all([
    requireCoach(),
    searchParams,
    Promise.all([getPlayers(), getPackages()]),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 sm:text-4xl">
          إضافة تقرير فني جديد
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          إنشاء تقرير فني شامل للاعب مع إمكانية إرفاق فيديوهات اليوتيوب للتحليل المرئي
        </p>
      </div>

      <ReportForm
        report={playerId ? { player_id: playerId } : undefined}
        players={players}
        packages={packages}
        defaultAuthorName={coach.display_name}
        action={saveReport}
      />
    </div>
  );
}
