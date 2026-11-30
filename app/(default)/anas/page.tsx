import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { AnasHero } from "@/components/layouts/anas/anas-hero";
import { PlayerAccessSection } from "@/components/layouts/player-access-section";
import { PlayerRegistrationForm } from "@/components/layouts/player-registration-form";
import { MobileContactActions } from "@/components/layouts/mobile-contact-actions";
import { SiteFooter } from "@/components/layouts/site-footer";
import { SiteNavbar } from "@/components/layouts/site-navbar";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { searchPlayer } from "@/app/(player)/player/actions";
import { getPlayer } from "@/services/players";
import PlayerHero from "@/components/player/playerid/PlayerHero";
import PlayerDashboard from "@/components/player/playerid/PlayerDashboard";
import PlayerDetails from "@/components/player/playerid/PlayerDetails";
import PlayerReports from "@/components/player/playerid/PlayerReports";
import type { Player } from "@/types/player";
import type { Report } from "@/types/reports";

const locale = "ar";

export const revalidate = 3600;

export const metadata: Metadata = {
  metadataBase: new URL("https://tennis.ahmedsamra.com"),
  title: "كابتن أحمد سمرة & كابتن أنس | تدريب وتحليل أداء لاعبي التنس",
  description:
    "المنصة الرسمية لمتابعة وتقارير لاعبي التنس المتدربين مع الكابتن أحمد سمرة والكابتن أنس. تسجيل اللاعبين الجدد وبوابة الاستعلام المباشر عن التقارير الفنية بكود اللاعب.",
  keywords: [
    "أحمد سمرة",
    "كابتن أنس",
    "كابتن أحمد سمرة وكابتن أنس",
    "تدريب تنس",
    "تحليل أداء تنس",
    "تقارير لاعبي التنس",
    "أكاديمية تنس",
    "تنس مصر",
  ],
  openGraph: {
    title: "كابتن أحمد سمرة & كابتن أنس | تدريب وتحليل أداء لاعبي التنس",
    description:
      "منصة تدريب، متابعة، وتحليل أداء لاعبي التنس مع كابتن أحمد سمرة وكابتن أنس.",
    images: ["/images/anas/ahmed-samra-anas.webp"],
  },
};

export default async function AnasPage({
  searchParams,
}: {
  searchParams: Promise<{ player?: string }>;
}) {
  const [dictionary, { player: playerCode }] = await Promise.all([
    getDictionary(locale),
    searchParams,
  ]);

  let playerDashboard:
    | { player: Player; reports: Report[] }
    | undefined;

  if (playerCode) {
    try {
      const { player, reports } = await getPlayer(playerCode);
      if (player) {
        playerDashboard = {
          player: player as Player,
          reports: reports as Report[],
        };
      }
    } catch {
      playerDashboard = undefined;
    }
  }

  // If a player code is searched, render their complete reports dashboard
  if (playerDashboard) {
    const { player, reports } = playerDashboard;

    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-5 sm:px-6 sm:py-8">
          <Link
            href="/anas"
            className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-green-700 transition hover:text-green-900"
          >
            <ArrowRight className="size-4" aria-hidden />
            العودة لصفحة كابتن أحمد سمرة وأنس / البحث عن لاعب آخر
          </Link>

          <PlayerHero player={player} reportsCount={reports.length} />
          <PlayerDashboard reportsCount={reports.length} />
          <PlayerDetails player={player} />
          <PlayerReports playerCode={player.player_code} reports={reports} />
        </div>
      </main>
    );
  }

  const navLinks = [
    { label: "الرئيسية", href: "/" },
    { label: "تسجيل لاعب جديد", href: "#register" },
    { label: "بوابة اللاعب", href: "#player-portal" },
  ];

  const registrationContent = {
    ...dictionary.registration,
    heading: "تسجيل لاعب جديد",
    description:
      "جاهز لبدء رحلتك في التنس وتطوير مستواك الفني والبدني؟ سجّل الآن وأخبرنا عن مستواك وتجربتك السابقة للانضمام للتدريب مع الكابتن أحمد سمرة والكابتن أنس.",
  };

  return (
    <>
      <SiteNavbar
        brand={dictionary.nav.brand}
        links={navLinks}
        locale={locale}
      />

      <main>
        {/* Joint Hero Section with real photo */}
        <AnasHero locale={locale} />

        {/* Section 1: Player Registration Form */}
        <PlayerRegistrationForm
          locale={locale}
          content={registrationContent}
        />

        {/* Section 2: Player Access Section */}
        <PlayerAccessSection
          locale={locale}
          searchAction={searchPlayer}
          redirectPath="/anas"
          customContent={{
            cardSubtitle:
              "أدخل كودك الخاص للوصول المباشر إلى ملفك وتقاريرك الفنية مع الكابتن أحمد سمرة والكابتن أنس.",
            helpText:
              "هذا الكود مخصص للاعبين المتدربين مع الكابتن أحمد سمرة والكابتن أنس.",
          }}
        />
      </main>

      <MobileContactActions
        callLabel={dictionary.contact.actions.call}
        whatsappLabel={dictionary.contact.actions.whatsapp}
      />

      <SiteFooter
        brand={dictionary.nav.brand}
        content={dictionary.footer}
        links={navLinks}
      />
    </>
  );
}
