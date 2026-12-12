"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, Eye, Mic, Pencil, Search, Users } from "lucide-react";

import DeletePlayerButton from "@/components/coach/DeletePlayerButton";
import QuickScoutingModal from "@/components/coach/QuickScoutingModal";

type PlayerRow = {
  id: string;
  player_code: string;
  preferred_name_ar: string;
  full_name_ar: string;
  birth_year: number;
  primary_club?: string | null;
  parent_phone?: string | null;
  session_price?: number | null;
  reports_count?: number;
  hours_total?: number;
};

function calcAge(birthYear: number) {
  if (!birthYear) return null;
  const age = new Date().getFullYear() - birthYear;
  return age >= 4 && age <= 80 ? age : null;
}

export default function PlayersTable({
  players,
  isAdmin = false,
}: {
  players: PlayerRow[];
  isAdmin?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [scoutingPlayer, setScoutingPlayer] = useState<{
    id: string;
    name: string;
    code: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return players;
    return players.filter((p) =>
      [
        p.player_code,
        p.preferred_name_ar,
        p.full_name_ar,
        p.primary_club ?? "",
        p.parent_phone ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [players, query]);

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث باسم اللاعب، الكود، النادي، أو رقم الهاتف..."
          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pr-11 pl-4 text-sm text-slate-800 shadow-sm transition focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <Users className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 font-bold text-slate-700">لا توجد نتائج مطابقة</p>
          <p className="mt-1 text-sm text-slate-500">
            جرّب البحث باسم أو كود آخر، أو أضف لاعباً جديداً.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile cards */}
          <div className="grid gap-3 md:hidden">
            {filtered.map((player) => {
              const fullName = player.full_name_ar || player.preferred_name_ar;
              const preferred =
                player.preferred_name_ar &&
                player.preferred_name_ar !== fullName
                  ? player.preferred_name_ar
                  : null;
              const age = calcAge(player.birth_year);
              return (
                <article
                  key={player.id}
                  className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-slate-900">
                        {fullName}
                        {preferred ? (
                          <span className="mr-1.5 text-xs font-normal text-slate-400">
                            ({preferred})
                          </span>
                        ) : null}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {player.birth_year ? `مواليد ${player.birth_year}` : "—"}
                        {age ? ` (${age} سنة)` : ""}
                        {player.primary_club ? ` · ${player.primary_club}` : ""}
                        {player.session_price != null ? ` · السيشن ${player.session_price} ج` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                      {(player.reports_count ?? 0) > 0 ? (
                        <span className="rounded-lg bg-sky-50 px-2 py-1 text-xs font-bold text-sky-700">
                          {player.reports_count} تقارير
                        </span>
                      ) : null}
                      {(player.hours_total ?? 0) > 0 ? (
                        <span className="rounded-lg bg-amber-50 px-2 py-1 text-xs font-bold text-amber-700">
                          {player.hours_total} ساعة
                        </span>
                      ) : null}
                      <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700">
                        {player.player_code}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-t border-slate-100 pt-3">
                    <Link
                      href={`/coach/players/${player.id}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      الملف والباكدجات
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        setScoutingPlayer({
                          id: player.id,
                          name: fullName,
                          code: player.player_code,
                        })
                      }
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-purple-50 px-3 py-2 text-xs font-bold text-purple-700 hover:bg-purple-100"
                    >
                      <Mic className="h-3.5 w-3.5" />
                      Scouting
                    </button>
                    <Link
                      href={`/coach/players/${player.id}/edit`}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      تعديل
                    </Link>
                    {isAdmin && (
                      <DeletePlayerButton playerId={player.id} playerName={fullName} />
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm md:block">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-bold text-slate-500">
                <tr>
                  <th className="px-5 py-4 text-right">الكود</th>
                  <th className="px-5 py-4 text-right">اللاعب</th>
                  <th className="px-5 py-4 text-center">التقارير / الساعات</th>
                  <th className="px-5 py-4 text-right">المواليد / العمر</th>
                  <th className="px-5 py-4 text-right">النادي</th>
                  <th className="px-5 py-4 text-right">سعر السيشن</th>
                  <th className="px-5 py-4 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((player) => {
                  const fullName = player.full_name_ar || player.preferred_name_ar;
                  const preferred =
                    player.preferred_name_ar &&
                    player.preferred_name_ar !== fullName
                      ? player.preferred_name_ar
                      : null;
                  const age = calcAge(player.birth_year);
                  return (
                    <tr
                      key={player.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-4">
                        <span className="inline-block rounded-lg bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700">
                          {player.player_code}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <Link
                          href={`/coach/players/${player.id}`}
                          className="font-bold text-slate-900 hover:text-emerald-700"
                        >
                          {fullName}
                        </Link>
                        {preferred ? (
                          <p className="text-xs text-slate-400">
                            الاسم المفضل: {preferred}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-5 py-4 text-center">
                        {(player.reports_count ?? 0) === 0 &&
                        (player.hours_total ?? 0) === 0 ? (
                          <span className="text-slate-300">—</span>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            {(player.reports_count ?? 0) > 0 ? (
                              <span className="inline-block rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700">
                                {player.reports_count}
                              </span>
                            ) : null}
                            {(player.hours_total ?? 0) > 0 ? (
                              <span className="inline-block rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                                {player.hours_total} ساعة
                              </span>
                            ) : null}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {player.birth_year || "—"}
                        {age ? (
                          <span className="mr-1.5 text-xs text-slate-400">
                            ({age} سنة)
                          </span>
                        ) : null}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {player.primary_club || "—"}
                      </td>
                      <td className="px-5 py-4 text-slate-700 font-semibold">
                        {player.session_price != null ? `${player.session_price} ج` : "—"}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <Link
                            href={`/coach/players/${player.id}`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            الملف
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              setScoutingPlayer({
                                id: player.id,
                                name: fullName,
                                code: player.player_code,
                              })
                            }
                            title="تقرير Scouting صوتي سريع"
                            className="inline-flex items-center gap-1 rounded-xl bg-purple-50 px-3 py-2 text-xs font-bold text-purple-700 transition hover:bg-purple-100"
                          >
                            <Mic className="h-3.5 w-3.5" />
                            Scouting
                          </button>
                          <Link
                            href={`/coach/players/${player.id}/edit`}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            تعديل
                          </Link>
                          <Link
                            href={`/player/${player.player_code}`}
                            target="_blank"
                            title="فتح بوابة اللاعب"
                            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-500 transition hover:border-emerald-200 hover:text-emerald-700"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                          {isAdmin && (
                            <DeletePlayerButton playerId={player.id} playerName={fullName} />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {scoutingPlayer && (
        <QuickScoutingModal
          player={scoutingPlayer}
          onClose={() => setScoutingPlayer(null)}
        />
      )}
    </div>
  );
}
