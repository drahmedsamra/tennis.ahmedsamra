import { Wallet } from "lucide-react";

import PaymentMethodsManager from "@/components/coach/PaymentMethodsManager";
import { requireCoach } from "@/lib/coach-auth";
import { getPaymentMethods } from "@/services/payment-methods";

export const dynamic = "force-dynamic";

export default async function PaymentMethodsPage() {
  const [coach, methods] = await Promise.all([
    requireCoach(),
    getPaymentMethods(false),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex items-center gap-3.5 rounded-3xl border border-slate-200/80 bg-white px-5 py-5 shadow-sm sm:px-7">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
          <Wallet className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-black text-slate-900">طرق الدفع</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            حدد طرق الدفع المتاحة (إنستاباي، فودافون كاش، تحويل بنكي...) لتظهر للاعبين عند الضغط على زر «طرق الدفع».
          </p>
        </div>
      </header>

      <PaymentMethodsManager
        methods={methods}
        isAdmin={coach.role === "admin"}
      />
    </div>
  );
}
