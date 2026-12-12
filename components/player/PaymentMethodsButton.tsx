"use client";

import { useState } from "react";
import { Check, Copy, Wallet, X } from "lucide-react";

import type { PaymentMethod } from "@/types/payment-methods";

export default function PaymentMethodsButton({
  methods,
}: {
  methods: PaymentMethod[];
}) {
  const [open, setOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (methods.length === 0) return null;

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-xs transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
      >
        <Wallet className="h-3.5 w-3.5 text-emerald-600" />
        طرق الدفع
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setOpen(false)}
          dir="rtl"
        >
          <div
            className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Wallet className="h-4 w-4" />
                </span>
                <h3 className="text-lg font-bold text-slate-900">طرق الدفع</h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="إغلاق"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              {methods.map((method) => {
                const copied = copiedId === method.id;
                return (
                  <div
                    key={method.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">
                        {method.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(method.id, method.account_info)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:border-emerald-200 hover:text-emerald-700"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            تم النسخ
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            نسخ
                          </>
                        )}
                      </button>
                    </div>
                    <p
                      dir="ltr"
                      className="mt-1.5 text-right font-mono text-sm font-bold text-emerald-700 select-all"
                    >
                      {method.account_info}
                    </p>
                    {method.notes ? (
                      <p className="mt-1.5 text-xs text-slate-500">
                        {method.notes}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
