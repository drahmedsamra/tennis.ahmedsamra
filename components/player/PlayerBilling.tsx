import {
  billingSummary,
  formatMoney,
  packagePaymentStatus,
  packageRemaining,
  unpaidSingleSessions,
} from "@/lib/billing";
import type { PlayerPackageWithUsage } from "@/types/packages";

type BillingReport = {
  id: string;
  title: string;
  package_id?: string | null;
  price?: number | null;
  is_paid?: boolean | null;
};

const statusUi = {
  paid: ["مدفوع بالكامل", "bg-emerald-100 text-emerald-700"],
  partial: ["مدفوع جزئياً", "bg-amber-100 text-amber-700"],
  unpaid: ["غير مدفوع", "bg-red-100 text-red-700"],
} as const;

export default function PlayerBilling({
  packages,
  reports,
}: {
  packages: PlayerPackageWithUsage[];
  reports: BillingReport[];
}) {
  const unpaidSingles = unpaidSingleSessions(reports);
  if (packages.length === 0 && unpaidSingles.length === 0) return null;

  const summary = billingSummary(packages, reports);

  return (
    <section className="space-y-4" dir="rtl">
      <h2 className="text-2xl font-bold text-slate-900">الباقات والمدفوعات</h2>

      {summary.totalRemaining > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900">
          <p className="text-lg font-bold">
            المتبقي عليك: {formatMoney(summary.totalRemaining)}
          </p>
          {summary.unpaidSinglesCount > 0 && (
            <p className="mt-1 text-sm">
              منها {formatMoney(summary.singlesRemaining)} عن{" "}
              {summary.unpaidSinglesCount} سيشن غير مدفوعة.
            </p>
          )}
        </div>
      )}

      {packages.map((pkg) => {
        const [label, cls] = statusUi[packagePaymentStatus(pkg)];
        const sessionsPct = Math.min(100, (pkg.sessions_used / pkg.sessions_count) * 100);
        const paidPct = pkg.price > 0 ? Math.min(100, (pkg.paid_amount / pkg.price) * 100) : 100;
        return (
          <article key={pkg.id} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xl font-bold text-slate-900">{pkg.name}</h3>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${cls}`}>{label}</span>
            </div>

            <p className="text-slate-700">
              التكلفة: <b>{formatMoney(pkg.price)}</b>
              {pkg.original_price && pkg.original_price > pkg.price ? (
                <span className="mr-2 text-sm text-slate-400 line-through">
                  {formatMoney(pkg.original_price)}
                </span>
              ) : null}
            </p>

            <div>
              <div className="mb-1 flex justify-between text-sm text-slate-600">
                <span>المدفوع الكلي: <b>{formatMoney(pkg.paid_amount)}</b></span>
                <span>المتبقي: <b>{formatMoney(packageRemaining(pkg))}</b></span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${paidPct}%` }} />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-sm text-slate-600">
                <span>السيشنز: <b>{pkg.sessions_used}</b> من {pkg.sessions_count}</span>
                <span>المتبقي: <b>{Math.max(0, pkg.sessions_count - pkg.sessions_used)}</b></span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-sky-500" style={{ width: `${sessionsPct}%` }} />
              </div>
            </div>
          </article>
        );
      })}

      {unpaidSingles.length > 0 && (
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-3 text-lg font-bold text-slate-900">سيشنز غير مدفوعة</h3>
          <ul className="divide-y divide-slate-100 text-sm text-slate-700">
            {unpaidSingles.map((r) => (
              <li key={r.id} className="flex justify-between py-2">
                <span>{r.title}</span>
                <b className="text-red-600">{formatMoney(r.price ?? 0)}</b>
              </li>
            ))}
          </ul>
        </article>
      )}
    </section>
  );
}
