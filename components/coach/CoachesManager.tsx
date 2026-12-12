import { Plus, Shield, ShieldCheck, Trash2, User } from "lucide-react";

import {
  addCoachAction,
  removeCoachAction,
  toggleCoachActiveAction,
  updateCoachAction,
} from "@/app/(coach)/coach/coaches/actions";
import type { CoachProfile } from "@/types/coaches";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none";

export default function CoachesManager({
  coaches,
  currentCoachId,
}: {
  coaches: CoachProfile[];
  currentCoachId: string;
}) {
  return (
    <div className="space-y-6">
      {/* Add New Coach */}
      <form
        action={addCoachAction}
        className="grid gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:grid-cols-2"
      >
        <div className="flex items-center gap-2 sm:col-span-2">
          <Plus className="h-5 w-5 text-emerald-600" />
          <h2 className="text-lg font-bold text-slate-900">
            إضافة مدرب جديد
          </h2>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-600">
            الاسم *
          </label>
          <input
            name="display_name"
            required
            placeholder="مثال: كابتن أنس"
            className={inputCls}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-600">
            اسم المستخدم (Username) *
          </label>
          <input
            name="username"
            required
            placeholder="مثال: anas"
            className={`${inputCls} font-mono lowercase`}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-600">
            كلمة المرور * (6 أحرف/أرقام على الأقل)
          </label>
          <input
            name="password"
            type="text"
            minLength={6}
            required
            placeholder="مثال: 123456"
            className={`${inputCls} font-mono`}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-600">
            الصلاحية *
          </label>
          <select name="role" defaultValue="coach" className={inputCls}>
            <option value="coach">مدرب فقط (يعدل تقاريره هو فقط)</option>
            <option value="admin">مدرب أدمن (كل الصلاحيات + إدارة المدربين)</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <button className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700">
            <Plus className="h-4 w-4" />
            إنشاء حساب المدرب
          </button>
        </div>
      </form>

      {/* Coaches List */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          المدربون المسجلون ({coaches.length})
        </h2>

        <div className="grid gap-4">
          {coaches.map((c) => {
            const isSelf = c.id === currentCoachId;
            return (
              <div
                key={c.id}
                className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                      {c.role === "admin" ? (
                        <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <User className="h-4 w-4" />
                      )}
                    </span>
                    <div>
                      <p className="font-bold text-slate-900">
                        {c.display_name}
                        {isSelf ? (
                          <span className="mr-2 text-xs font-semibold text-emerald-600">
                            (أنت)
                          </span>
                        ) : null}
                      </p>
                      <p className="font-mono text-xs text-slate-500">
                        @{c.username}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        c.role === "admin"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-sky-50 text-sky-700"
                      }`}
                    >
                      {c.role === "admin" ? "أدمن" : "مدرب"}
                    </span>
                    {!c.is_active && (
                      <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-bold text-red-600">
                        موقوف
                      </span>
                    )}
                  </div>

                  {!isSelf && (
                    <div className="flex items-center gap-2">
                      <form
                        action={toggleCoachActiveAction.bind(
                          null,
                          c.id,
                          c.is_active,
                        )}
                      >
                        <button className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
                          {c.is_active ? "إيقاف" : "تفعيل"}
                        </button>
                      </form>
                      <form action={removeCoachAction.bind(null, c.id)}>
                        <button className="inline-flex items-center gap-1 rounded-xl bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100">
                          <Trash2 className="h-3.5 w-3.5" />
                          حذف
                        </button>
                      </form>
                    </div>
                  )}
                </div>

                <form
                  action={updateCoachAction.bind(null, c.id)}
                  className="grid gap-3 sm:grid-cols-4"
                >
                  <input
                    name="display_name"
                    required
                    defaultValue={c.display_name}
                    placeholder="الاسم"
                    className={inputCls}
                  />
                  <select
                    name="role"
                    defaultValue={c.role}
                    disabled={isSelf}
                    className={`${inputCls} disabled:opacity-60`}
                  >
                    <option value="coach">مدرب فقط</option>
                    <option value="admin">مدرب أدمن</option>
                  </select>
                  <input
                    name="password"
                    type="text"
                    minLength={6}
                    placeholder="كلمة مرور جديدة (اختياري)"
                    className={`${inputCls} font-mono`}
                  />
                  <button className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800">
                    حفظ التعديل
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export { Shield };
