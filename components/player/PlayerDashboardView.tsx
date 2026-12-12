import Link from "next/link";
import { ArrowRight } from "lucide-react";

import PlayerHero from "@/components/player/playerid/PlayerHero";
import PlayerDashboard from "@/components/player/playerid/PlayerDashboard";
import PlayerDetails from "@/components/player/playerid/PlayerDetails";
import PlayerReports from "@/components/player/playerid/PlayerReports";
import PlayerBilling from "@/components/player/PlayerBilling";
import PaymentMethodsButton from "@/components/player/PaymentMethodsButton";
import { getPackages } from "@/services/packages";
import { getPaymentMethods } from "@/services/payment-methods";
import type { Player } from "@/types/player";
import type { Report } from "@/types/reports";

export type PlayerDashboardViewProps = {
  player: Player;
  reports: Report[];
  backHref?: string;
  backLabel?: string;
};

/**
 * Unified, reusable view for displaying a player's profile and technical reports.
 * Used when a player logs in via code on the homepage, partner pages (/anas),
 * or directly on the dedicated player route (/player/[id]).
 */
export async function PlayerDashboardView({
  player,
  reports,
  backHref = "/",
  backLabel = "العودة للرئيسية / البحث عن لاعب آخر",
}: PlayerDashboardViewProps) {
  const [packages, paymentMethods] = await Promise.all([
    getPackages(player.id).catch(() => []),
    getPaymentMethods(true).catch(() => []),
  ]);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-5 sm:px-6 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {backHref ? (
            <Link
              href={backHref}
              className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-green-700 transition hover:text-green-900"
            >
              <ArrowRight className="size-4" aria-hidden />
              {backLabel}
            </Link>
          ) : (
            <span />
          )}

          <PaymentMethodsButton methods={paymentMethods} />
        </div>

        <PlayerHero player={player} reportsCount={reports.length} />
        <PlayerDashboard reportsCount={reports.length} />
        <PlayerDetails player={player} />
        <PlayerReports playerCode={player.player_code} reports={reports} />
        <PlayerBilling packages={packages} reports={reports} />
      </div>
    </main>
  );
}

export default PlayerDashboardView;
