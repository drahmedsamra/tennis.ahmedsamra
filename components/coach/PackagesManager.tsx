import {
  addPackage,
  markPackageFullyPaid,
  removePackage,
  savePackagePayment,
} from "@/app/(coach)/coach/packages/actions";
import {
  formatMoney,
  packagePaymentStatus,
  packageRemaining,
} from "@/lib/billing";
import type { PlayerPackageWithUsage } from "@/types/packages";

const input =
  "w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm focus:border-emerald-500 focus:bg-white focus:outline-none";

const statusUi = {
  paid: ["مدفوع بالكامل", "bg-emerald-100 text-emerald-700"],
  partial: ["مدفوع جزئياً", "bg-amber-100 text-amber-700"],
  unpaid: ["غير مدفوع", "bg-red-100 text-red-700"],
} as const;

export default function PackagesManager({
  playerId,
  packages,
  isAdmin = false,
}: {
  playerId: string;
  packages: PlayerPackageWithUsage[];
  isAdmin?: boolean;
}) {
  return (
    <section className="space-y-6 rounded-2xl bg-white p-8 shadow" dir="rtl">
      <h2 className="text-2xl font-bold text-slate-900">الباكدجات والمدفوعات</h2>

      {packages.length === 0 ? (
        <p className="text-sm text-slate-500">لا توجد باكدجات لهذا اللاعب.</p>
      ) : (
        <div className="space-y-4">
          {packages.map((pkg) => {
            const [label, cls] = statusUi[packagePaymentStatus(pkg)];
            return (
              <div key={pkg.id} className="space-y-3 rounded-2xl border border-slate-200 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-900">{pkg.name}</h3>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${cls}`}>{label}</span>
                </div>
                <p className="text-sm text-slate-600">
                  التكلفة: <b>{formatMoney(pkg.price)}</b>
                  {pkg.original_price ? <> (بدل {formatMoney(pkg.original_price)})</> : null}
                  {" · "}المدفوع: <b>{formatMoney(pkg.paid_amount)}</b>
                  {" · "}المتبقي: <b>{formatMoney(packageRemaining(pkg))}</b>
                </p>
                <p className="text-sm text-slate-600">
                  السيشنز: <b>{pkg.sessions_used}</b> من {pkg.sessions_count} (المتبقي{" "}
                  {Math.max(0, Math.round((pkg.sessions_count - pkg.sessions_used) * 10) / 10)})
                  {pkg.sessions_used > pkg.sessions_count && (
                    <span className="mr-2 font-bold text-red-600">⚠ تجاوز عدد سيشنز الباكدج</span>
                  )}
                </p>
                <div className="flex flex-wrap items-end gap-3">
                  <form
                    action={savePackagePayment.bind(null, pkg.id, playerId)}
                    className="flex items-end gap-2"
                  >
                    <label className="text-xs font-bold text-slate-600">
                      المدفوع الكلي (ج)
                      <input name="paid_amount" type="number" min="0" step="0.01" defaultValue={pkg.paid_amount} className={`${input} mt-1 w-40`} />
                    </label>
                    <button className="rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700">
                      حفظ
                    </button>
                  </form>
                  {pkg.paid_amount < pkg.price && (
                    <form
                      action={markPackageFullyPaid.bind(
                        null,
                        pkg.id,
                        playerId,
                        pkg.price,
                      )}
                    >
                      <button className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700 hover:bg-emerald-100">
                        ✓ تم الدفع بالكامل
                      </button>
                    </form>
                  )}
                  {isAdmin && (
                    <form action={removePackage.bind(null, pkg.id, playerId)}>
                      <button className="rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-100">
                        حذف الباكدج
                      </button>
                    </form>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <form action={addPackage.bind(null, playerId)} className="grid gap-3 rounded-2xl bg-slate-50 p-5 sm:grid-cols-2">
        <h3 className="font-bold text-slate-900 sm:col-span-2">إضافة باكدج جديد</h3>
        <input name="name" required placeholder="اسم الباكدج (مثال: باكدج 12 سيشن)" className={`${input} sm:col-span-2`} />
        <input name="sessions_count" type="number" min="1" required placeholder="عدد السيشنز" className={input} />
        <input name="price" type="number" min="0" step="0.01" required placeholder="التكلفة (مثال: 10000)" className={input} />
        <input name="original_price" type="number" min="0" step="0.01" placeholder="التكلفة قبل الخصم (اختياري)" className={input} />
        <input name="paid_amount" type="number" min="0" step="0.01" placeholder="المدفوع الآن (اختياري)" className={input} />
        <input name="notes" placeholder="ملاحظات (اختياري)" className={`${input} sm:col-span-2`} />
        <button className="rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700 sm:col-span-2">
          إضافة الباكدج
        </button>
      </form>
    </section>
  );
}
