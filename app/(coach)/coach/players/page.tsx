import Link from "next/link";
import { Plus, Users } from "lucide-react";

import { requireCoach } from "@/lib/coach-auth";
import { createClient } from "@/lib/supabase/server";
import PlayersTable from "@/components/coach/PlayersTable";

export const dynamic = "force-dynamic";

export default async function PlayersPage() {
  const coach = await requireCoach();
  const supabase = await createClient();
  const { data: rawPlayers } = await supabase
    .from("players")
    .select("*, player_reports(id, sessions_count)")
    .order("preferred_name_ar");

  const players = (rawPlayers ?? []).map((row) => {
    const { player_reports, ...player } = row as typeof row & {
      player_reports?: { id: string; sessions_count?: number | null }[] | null;
    };
    const reportsList = (player_reports ?? []) as {
      id: string;
      sessions_count?: number | null;
    }[];
    const hours = reportsList.reduce(
      (sum, r) => sum + (r.sessions_count != null ? Number(r.sessions_count) : 0),
      0,
    );
    return {
      ...player,
      reports_count: reportsList.length,
      hours_total: Math.round(hours * 10) / 10,
    };
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white px-5 py-5 shadow-sm sm:px-7">
        <div className="flex items-center gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <Users className="h-6 w-6" />
          </span>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-black text-slate-900">اللاعبون</h1>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                {players.length}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-slate-500">
              إدارة ملفات اللاعبين، الباكدجات، والوصول السريع لبوابة كل لاعب.
            </p>
          </div>
        </div>

        <Link
          href="/coach/players/new"
          className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          إضافة لاعب جديد
        </Link>
      </header>

      <PlayersTable
        players={players}
        isAdmin={coach.role === "admin"}
      />
    </div>
  );
}
