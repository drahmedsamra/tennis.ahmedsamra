import { GallerySlider } from "@/components/layouts/gallery-slider";
import { LocationsSection } from "@/components/layouts/locations-section";
import { HeroSection } from "@/components/layouts/hero/hero-section";
import { MobileContactActions } from "@/components/layouts/mobile-contact-actions";
import { PlayerAccessSection } from "@/components/layouts/player-access-section";
import { PlayerRegistrationForm } from "@/components/layouts/player-registration-form";
import { PricingSection } from "@/components/layouts/pricing-section";
import { ServicesSection } from "@/components/layouts/services-section";
import { StorySection } from "@/components/layouts/story-section";

import { SiteFooter } from "@/components/layouts/site-footer";
import { SiteNavbar } from "@/components/layouts/site-navbar";
import { getMarketingNavLinks } from "@/config/navigation";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { PlayerDashboardView } from "@/components/player/PlayerDashboardView";
import type { SearchState } from "@/app/(player)/player/actions";
import type { Player } from "@/types/player";
import type { Report } from "@/types/reports";
import type { GalleryImage } from "@/types/gallery";

type PlayerSearchAction = (
  prevState: SearchState,
  formData: FormData,
) => Promise<SearchState>;

type PlayerDashboardData = {
  player: Player;
  reports: Report[];
};

type HomePageProps = {
  dictionary: Dictionary;
  locale: Locale;
  playerDashboard?: PlayerDashboardData;
  playerSearchAction?: PlayerSearchAction;
  playerSearchRedirectToHome?: boolean;
  galleryImages?: GalleryImage[];
};

export function HomePage({
  dictionary,
  locale,
  playerDashboard,
  playerSearchAction,
  playerSearchRedirectToHome = false,
  galleryImages = [],
}: HomePageProps) {
  const navLinks = getMarketingNavLinks(dictionary);

  if (playerDashboard) {
    return (
      <PlayerDashboardView
        player={playerDashboard.player}
        reports={playerDashboard.reports}
        backHref="/"
      />
    );
  }

  return (
    <>
      <SiteNavbar
        brand={dictionary.nav.brand}
        links={navLinks}
        locale={locale}
      />

      <main>
        <HeroSection
          locale={locale}
          content={dictionary.hero}
        />

        <PlayerRegistrationForm
          locale={locale}
          content={dictionary.registration}
        />

        <PlayerAccessSection
          locale={locale}
          searchAction={playerSearchAction}
          redirectToHome={playerSearchRedirectToHome}
        />

        <PricingSection content={dictionary.pricing} locale={locale} />

        <ServicesSection
          content={dictionary.services}
        />

        <GallerySlider
          content={dictionary.gallery}
          locale={locale}
          initialImages={galleryImages}
        />

        <LocationsSection
          content={dictionary.locations}
          locale={locale}
        />

        <StorySection
          content={dictionary.story}
          locale={locale}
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
