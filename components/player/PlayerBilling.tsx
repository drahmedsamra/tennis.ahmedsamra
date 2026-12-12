import PaymentMethodsButton from "@/components/player/PaymentMethodsButton";
import {
  billingSummary,
  formatMoney,
  packagePaymentStatus,
  packageRemaining,
} from "@/lib/billing";
import type { PlayerPackageWithUsage } from "@/types/packages";
import type { PaymentMethod } from "@/types/payment-methods";

type BillingReport = {
  id: string;
  title: string;
  package_id?: string | null;
  price?: number | null;
  is_paid?: boolean | null;
};

const statusUi = {
  paid: ["مكتمل", "bg-emerald-100 text-emerald-700"],
  partial: ["متبقي جزء", "bg-amber-100 text-amber-700"],
  unpaid: ["قيد السداد", "bg-slate-100 text-slate-600"],
} as const;

export default function PlayerBilling({
  packages,
  reports,
  paymentMethods = [],
}: {
  packages: PlayerPackageWithUsage[];
  reports: BillingReport[];
  paymentMethods?: PaymentMethod[];
}) {
  const summary = billingSummary(packages, reports);
  if (packages.length === 0 && summary.singlesRemaining <= 0) return null;

  return (
    <section className="space-y-4" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-slate-900">الباقات والرصيد</h2>
        <PaymentMethodsButton methods={paymentMethods} />
      </div>

      {packages.map((pkg) => {
        const [label, cls] = statusUi[packagePaymentStatus(pkg)];
        const remaining = packageRemaining(pkg);
        const sessionsPct = Math.min(100, (pkg.sessions_used / pkg.sessions_count) * 100);
        const paidPct = pkg.price > 0 ? Math.min(100, (pkg.paid_amount / pkg.price) * 100) : 100;

        return (
          <article key={pkg.id} className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-2">
                <h3 className="text-lg font-bold text-slate-900">{pkg.name}</h3>
                <span className="text-sm font-semibold text-slate-600">
                  ({formatMoney(pkg.price)}
                  {pkg.original_price && pkg.original_price > pkg.price ? (
                    <span className="mr-1 text-xs text-slate-400 line-through">
                      {formatMoney(pkg.original_price)}
                    </span>
                  ) : null}
                  )
                </span>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${cls}`}>{label}</span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <div className="mb-1 flex justify-between text-xs text-slate-600">
                  <span>المدفوع: <b>{formatMoney(pkg.paid_amount)}</b></span>
                  <span>المتبقي: <b>{formatMoney(remaining)}</b></span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${paidPct}%` }} />
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs text-slate-600">
                  <span>السيشنز: <b>{pkg.sessions_used}</b> / {pkg.sessions_count}</span>
                  <span>المتبقي: <b>{Math.max(0, Math.round((pkg.sessions_count - pkg.sessions_used) * 10) / 10)}</b></span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-sky-500" style={{ width: `${sessionsPct}%` }} />
                </div>
              </div>
            </div>
          </article>
        );
      })}

      {summary.singlesRemaining > 0 && (
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm shadow-sm">
          <span className="font-medium text-slate-700">رصيد متبقي</span>
          <b className="text-base text-slate-900">{formatMoney(summary.singlesRemaining)}</b>
        </div>
      )}
    </section>
  );
}
