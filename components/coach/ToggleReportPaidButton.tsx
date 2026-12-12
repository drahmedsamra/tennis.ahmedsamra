"use client";

import { useOptimistic, useTransition } from "react";
import { Check, CircleDollarSign } from "lucide-react";

import { toggleReportPaid } from "@/app/(coach)/coach/reports/actions";

export default function ToggleReportPaidButton({
  reportId,
  playerId,
  price,
  isPaid,
  sessionsCount = 1,
}: {
  reportId: string;
  playerId?: string;
  price: number;
  isPaid: boolean;
  sessionsCount?: number;
}) {
  const [isPending, startTransition] = useTransition();
  const [optimisticPaid, setOptimisticPaid] = useOptimistic(isPaid);

  const countSuffix = sessionsCount > 1 ? ` · ${sessionsCount} سيشن` : "";

  const handleClick = () => {
    const next = !optimisticPaid;
    startTransition(async () => {
      setOptimisticPaid(next);
      await toggleReportPaid(reportId, next, playerId);
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      title={optimisticPaid ? "اضغط لإلغاء حالة الدفع" : "اضغط لتحديد التقرير كمدفوع"}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold transition disabled:opacity-60 ${
        optimisticPaid
          ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
          : "border-red-200 bg-red-50 text-red-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
      }`}
    >
      {optimisticPaid ? (
        <Check className="h-3.5 w-3.5" />
      ) : (
        <CircleDollarSign className="h-3.5 w-3.5" />
      )}
      <span>
        {price} ج · {optimisticPaid ? "مدفوع" : "غير مدفوع"}
        {countSuffix}
      </span>
    </button>
  );
}
