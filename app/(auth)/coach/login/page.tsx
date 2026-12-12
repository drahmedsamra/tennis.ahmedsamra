"use client";

import { useActionState } from "react";
import { Lock, LogIn, User } from "lucide-react";

import { BrandLogo } from "@/components/common/brand-logo";
import { loginCoach, type LoginState } from "./actions";

const initialState: LoginState = {};

export default function CoachLoginPage() {
  const [state, formAction, isPending] = useActionState(
    loginCoach,
    initialState,
  );

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6 rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xl">
        <div className="flex flex-col items-center text-center">
          <BrandLogo variant="light" size="md" subtitle="لوحة تحكم المدرب" />
          <h1 className="mt-5 text-2xl font-black text-slate-900">
            تسجيل دخول المدرب
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            أدخل اسم المستخدم وكلمة المرور للمتابعة
          </p>
        </div>

        <form action={formAction} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              اسم المستخدم
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                name="username"
                type="text"
                autoComplete="username"
                required
                placeholder="samra"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-3.5 pr-10 pl-4 text-sm text-slate-800 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              كلمة المرور
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="••••••"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-3.5 pr-10 pl-4 text-sm text-slate-800 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>
          </div>

          {state?.error && (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-center text-xs font-bold text-red-600">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            <span>{isPending ? "جاري الدخول..." : "دخول"}</span>
          </button>
        </form>
      </div>
    </main>
  );
}
