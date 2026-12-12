import { ShieldCheck } from "lucide-react";

import CoachesManager from "@/components/coach/CoachesManager";
import { requireAdminCoach } from "@/lib/coach-auth";
import { getCoaches } from "@/services/coaches";

export const dynamic = "force-dynamic";

export default async function CoachesPage() {
  const [admin, coaches] = await Promise.all([
    requireAdminCoach(),
    getCoaches(),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex items-center gap-3.5 rounded-3xl border border-slate-200/80 bg-white px-5 py-5 shadow-sm sm:px-7">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
          <ShieldCheck className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-black text-slate-900">إدارة المدربين</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            إضافة مدربين جدد وتحديد صلاحياتهم (أدمن أو مدرب فقط يكتب ويعدل تقاريره).
          </p>
        </div>
      </header>

      <CoachesManager coaches={coaches} currentCoachId={admin.id} />
    </div>
  );
}
