import { Plus, Trash2, Wallet } from "lucide-react";

import {
  addPaymentMethod,
  editPaymentMethod,
  removePaymentMethod,
  togglePaymentMethod,
} from "@/app/(coach)/coach/payment-methods/actions";
import type { PaymentMethod } from "@/types/payment-methods";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none";

export default function PaymentMethodsManager({
  methods,
  isAdmin = false,
}: {
  methods: PaymentMethod[];
  isAdmin?: boolean;
}) {
  return (
    <div className="space-y-6">
      {/* Add New Method */}
      <form
        action={addPaymentMethod}
        className="grid gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:grid-cols-2"
      >
        <div className="flex items-center gap-2 sm:col-span-2">
          <Plus className="h-5 w-5 text-emerald-600" />
          <h2 className="text-lg font-bold text-slate-900">
            إضافة طريقة دفع جديدة
          </h2>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-600">
            اسم الطريقة *
          </label>
          <input
            name="title"
            required
            placeholder="مثال: إنستاباي / فودافون كاش / كاش"
            className={inputCls}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-600">
            الرقم / الحساب / العنوان *
          </label>
          <input
            name="account_info"
            required
            placeholder="مثال: 010xxxxxxxx أو ahmedsamra@instapay"
            className={`${inputCls} font-mono`}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-600">
            تعليمات إضافية (اختياري)
          </label>
          <input
            name="notes"
            placeholder="مثال: برجاء إرسال صورة التحويل على واتساب"
            className={inputCls}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-600">
            الترتيب
          </label>
          <input
            name="sort_order"
            type="number"
            defaultValue={methods.length + 1}
            className={inputCls}
          />
        </div>

        <div className="sm:col-span-2">
          <button className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700">
            <Plus className="h-4 w-4" />
            حفظ طريقة الدفع
          </button>
        </div>
      </form>

      {/* Existing Methods */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          طرق الدفع الحالية ({methods.length})
        </h2>

        {methods.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <Wallet className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 font-bold text-slate-700">
              لم يتم إضافة طرق دفع بعد
            </p>
            <p className="mt-1 text-sm text-slate-500">
              أضف طرق الدفع من النموذج أعلاه لتظهر للاعبين في بوابة اللاعب.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {methods.map((method) => (
              <div
                key={method.id}
                className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">
                      {method.title}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        method.is_active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {method.is_active ? "مفعّل للاعبين" : "مخفي"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <form
                      action={togglePaymentMethod.bind(
                        null,
                        method.id,
                        method.is_active,
                      )}
                    >
                      <button className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
                        {method.is_active ? "إخفاء" : "تفعيل"}
                      </button>
                    </form>
                    {isAdmin && (
                      <form action={removePaymentMethod.bind(null, method.id)}>
                        <button
                          title="حذف"
                          className="inline-flex items-center gap-1 rounded-xl bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          حذف
                        </button>
                      </form>
                    )}
                  </div>
                </div>

                <form
                  action={editPaymentMethod.bind(null, method.id)}
                  className="grid gap-3 sm:grid-cols-4"
                >
                  <input
                    name="title"
                    required
                    defaultValue={method.title}
                    placeholder="الاسم"
                    className={inputCls}
                  />
                  <input
                    name="account_info"
                    required
                    defaultValue={method.account_info}
                    placeholder="الرقم / الحساب"
                    className={`${inputCls} font-mono`}
                  />
                  <input
                    name="notes"
                    defaultValue={method.notes ?? ""}
                    placeholder="تعليمات"
                    className={inputCls}
                  />
                  <div className="flex gap-2">
                    <input
                      name="sort_order"
                      type="number"
                      defaultValue={method.sort_order}
                      className={`${inputCls} w-20 text-center`}
                    />
                    <button className="flex-1 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800">
                      تحديث
                    </button>
                  </div>
                </form>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
