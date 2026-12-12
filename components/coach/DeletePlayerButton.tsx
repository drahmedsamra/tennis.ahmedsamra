"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";

import { removePlayer } from "@/app/(coach)/coach/players/actions";

export default function DeletePlayerButton({
  playerId,
  playerName,
  redirectTo,
  label,
  className,
}: {
  playerId: string;
  playerName: string;
  redirectTo?: string;
  label?: string;
  className?: string;
}) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    const confirmed = window.confirm(
      `هل أنت متأكد من حذف اللاعب "${playerName}" نهائياً؟\nسيتم حذف جميع تقاريره وباكدجاته أيضاً ولا يمكن التراجع.`,
    );
    if (!confirmed) return;

    startTransition(async () => {
      await removePlayer(playerId, redirectTo);
    });
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      title="حذف اللاعب"
      className={
        className ??
        "inline-flex items-center gap-1 rounded-xl bg-red-50 px-2.5 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
      }
    >
      <Trash2 className="h-3.5 w-3.5" />
      {label ? <span>{isPending ? "جاري الحذف..." : label}</span> : null}
    </button>
  );
}
