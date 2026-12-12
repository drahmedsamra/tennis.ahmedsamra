"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";

import { removeReport } from "@/app/(coach)/coach/reports/actions";

export default function DeleteReportButton({
  reportId,
  playerId,
  redirectTo,
  label,
  className,
}: {
  reportId: string;
  playerId?: string;
  redirectTo?: string;
  label?: string;
  className?: string;
}) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (!window.confirm("هل أنت متأكد من حذف هذا التقرير نهائياً؟")) return;
    startTransition(async () => {
      await removeReport(reportId, playerId, redirectTo);
    });
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      title="حذف التقرير"
      className={
        className ??
        "inline-flex items-center gap-1 rounded-xl bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
      }
    >
      <Trash2 className="h-3.5 w-3.5" />
      {label ? <span>{isPending ? "جاري الحذف..." : label}</span> : null}
    </button>
  );
}
