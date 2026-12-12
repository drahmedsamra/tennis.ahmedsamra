import { Sparkles } from "lucide-react";

import CoachAiAssistant from "@/components/coach/CoachAiAssistant";

export const dynamic = "force-dynamic";

export default function CoachAiPage() {
  const isConfigured = Boolean(process.env.GEMINI_API_KEY);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex items-center gap-3.5 rounded-3xl border border-slate-200/80 bg-white px-5 py-5 shadow-sm sm:px-7">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
          <Sparkles className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            المساعد الذكي للمدرب
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            اطلب منه بالصوت أو الكتابة إنشاء تقارير، تسجيل سيشنز أو مشاهدات، متابعة الأرصدة، وتحديث الدفع.
          </p>
        </div>
      </header>

      <CoachAiAssistant isConfigured={isConfigured} />
    </div>
  );
}
