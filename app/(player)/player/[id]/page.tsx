import { PlayerDashboardView } from "@/components/player/PlayerDashboardView";
import { getPlayer } from "@/services/players";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function PlayerPage({
  params,
}: Props) {
  const { id } = await params;

  const { player, reports } = await getPlayer(id);

  if (!player) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <h1 className="text-2xl font-bold text-slate-800">
          Player not found
        </h1>
      </main>
    );
  }

  return (
    <PlayerDashboardView
      player={player}
      reports={reports}
      backHref="/"
      backLabel="العودة للرئيسية / البحث عن لاعب آخر"
    />
  );
}