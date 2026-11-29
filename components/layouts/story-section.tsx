"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Check,
  ChevronDown,
  Compass,
  Flame,
  Medal,
  MessageCircle,
  Quote,
  Sparkles,
  Trophy,
  Users,
  Zap,
} from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { contactInfo } from "@/config/contact";
import { cn } from "@/lib/utils";

type StorySectionProps = {
  content: Dictionary["story"];
  locale: Locale;
};

const chapterIcons = [
  Flame,    // Chapter 1: The Beginning & Challenge
  Zap,      // Chapter 2: The Turning Point
  Award,    // Chapter 3: Study & Self-Transformation
  Users,    // Chapter 4: Mentorship & National Team
];

const statIcons = [
  Trophy,   // +100 championships
  Medal,    // #4 in Egypt
  BookOpen, // +50 credentials
  Zap,      // 1st performance app
];

export function StorySection({ content, locale }: StorySectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isRtl = locale === "ar";

  const waMessage = isRtl
    ? "أهلاً كابتن أحمد سمرة، قرأت قصتك الملهمة وأود الاستفسار عن برامج التدريب وخطة التطوير الفني."
    : "Hello Coach Ahmed Samra, I read your inspiring story and would like to inquire about training programs and technical development.";
  const waUrl = `${contactInfo.whatsappHref}?text=${encodeURIComponent(waMessage)}`;

  const visibleChapters = isExpanded
    ? content.chapters
    : content.chapters.slice(0, 2);

  return (
    <section
      id="about"
      aria-labelledby="story-heading"
      className="relative isolate scroll-mt-14 overflow-hidden border-y border-emerald-600/20 bg-gradient-to-b from-[#eaf3eb] via-[#f3f8f4] to-[#eaf3eb] dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 py-16 sm:py-24 lg:scroll-mt-16 shadow-[inset_0_4px_12px_rgba(0,0,0,0.03),inset_0_-4px_12px_rgba(0,0,0,0.03)]"
    >
      {/* Invisible anchor for #story as well */}
      <span id="story" className="sr-only" />

      {/* Subtle Court Decorative Markings */}
      <div
        aria-hidden
        className="court-mark absolute -start-24 top-20 hidden size-96 opacity-30 lg:block pointer-events-none"
      />
      <div
        aria-hidden
        className="court-mark absolute -end-24 bottom-24 hidden size-96 opacity-30 lg:block pointer-events-none"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-bold tracking-wider text-emerald-800 dark:text-emerald-300 uppercase shadow-xs">
            <Sparkles className="size-3.5 text-emerald-600" />
            <span>{content.eyebrow}</span>
          </div>

          <h2
            id="story-heading"
            className="mt-4 text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl"
          >
            {content.heading}
          </h2>

          <p className="mt-3 text-base sm:text-xl font-bold text-emerald-700 dark:text-emerald-400">
            {content.intro}
          </p>
        </div>

        {/* 4 Key Milestone Stats */}
        <div className="mt-10 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
          {content.stats.map((stat, idx) => {
            const Icon = statIcons[idx] ?? Trophy;
            return (
              <div
                key={idx}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-emerald-600/20 bg-white/95 dark:bg-slate-900/90 p-4 sm:p-5 shadow-sm hover:border-emerald-500/60 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                {/* Decorative Top Accent Stripe */}
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500/40 via-emerald-400 to-emerald-500/40" />

                <div className="flex items-center justify-between gap-2">
                  <span className="text-2xl sm:text-3xl font-black text-emerald-700 dark:text-emerald-400">
                    {stat.value}
                  </span>
                  <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                    <Icon className="size-4" />
                  </span>
                </div>

                <div className="mt-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {stat.label}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 leading-tight">
                    {stat.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Story Chapters Timeline */}
        <div className="mt-12 space-y-6 sm:space-y-8">
          {visibleChapters.map((chapter, idx) => {
            const Icon = chapterIcons[idx] ?? Flame;
            const isTurningPoint = chapter.id === "turning-point";

            return (
              <article
                key={chapter.id}
                className={cn(
                  "relative overflow-hidden rounded-3xl border-2 p-6 sm:p-8 transition-all duration-300",
                  "bg-white dark:bg-slate-900",
                  isTurningPoint
                    ? "border-amber-400/60 dark:border-amber-500/40 shadow-lg shadow-amber-500/5 ring-1 ring-amber-400/20"
                    : "border-slate-200/90 dark:border-slate-800 shadow-md shadow-slate-200/40 dark:shadow-none hover:border-emerald-500/50"
                )}
              >
                {/* Top Subtle Stripe */}
                <div
                  className={cn(
                    "absolute inset-x-0 top-0 h-1.5",
                    isTurningPoint
                      ? "bg-gradient-to-r from-amber-500 via-orange-400 to-amber-500"
                      : "bg-gradient-to-r from-emerald-500/40 via-emerald-400 to-emerald-500/40"
                  )}
                />

                <div className="flex flex-col gap-4">
                  {/* Step & Badge Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-500/15 text-xs font-black text-emerald-800 dark:text-emerald-300">
                        {chapter.step}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-bold",
                          isTurningPoint
                            ? "border border-amber-500/30 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200"
                            : "border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200"
                        )}
                      >
                        <Icon className="size-3" />
                        <span>{chapter.badge}</span>
                      </span>
                    </div>

                    <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                      {isRtl ? `المحطة ${chapter.step}` : `Milestone ${chapter.step}`}
                    </span>
                  </div>

                  {/* Chapter Title */}
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                    {chapter.title}
                  </h3>

                  {/* Special Turning Point Quote Box */}
                  {chapter.quote && (
                    <div className="rounded-2xl border-s-4 border-amber-500 bg-amber-500/10 p-4 sm:p-5">
                      <div className="flex items-start gap-3">
                        <Quote className="size-6 shrink-0 text-amber-600 dark:text-amber-400 rotate-180" />
                        <p className="text-base sm:text-lg font-black italic text-amber-950 dark:text-amber-100">
                          “{chapter.quote}”
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Chapter Body Text */}
                  <p className="text-sm sm:text-base leading-relaxed sm:leading-8 text-slate-700 dark:text-slate-200 font-normal">
                    {chapter.text}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Expand / Collapse Button */}
        <div className="mt-8 flex flex-col items-center justify-center">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="group inline-flex items-center gap-2.5 rounded-2xl border-2 border-emerald-600/30 bg-white dark:bg-slate-900 px-6 py-3.5 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300 shadow-md hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer"
          >
            <span>
              {isExpanded
                ? (isRtl ? "عرض تفاصيل أقل" : "Show Less")
                : (isRtl ? "اقرأ القصة كاملة ورسالتي في التدريب (عرض المزيد)" : "Read Full Story & Mission (Show More)")}
            </span>
            <ChevronDown
              className={cn(
                "size-4 text-emerald-600 dark:text-emerald-400 transition-transform duration-300",
                isExpanded && "rotate-180"
              )}
            />
          </button>
        </div>

        {/* The Mission Manifesto Card (Expanded) */}
        {isExpanded && (
          <div className="mt-12 relative overflow-hidden rounded-3xl border-2 border-emerald-500/40 bg-gradient-to-br from-slate-950 via-[#062013] to-slate-950 p-6 sm:p-12 text-white shadow-2xl animate-in fade-in-50 duration-500">
            {/* Atmospheric Glow Background */}
            <div className="absolute -top-24 -end-24 size-80 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -start-24 size-80 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center">
              {/* Mission Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/20 px-4 py-1.5 text-xs font-bold text-emerald-300">
                <Compass className="size-3.5" />
                <span>{content.mission.badge}</span>
              </div>

              {/* Core Statement */}
              <p className="mt-5 text-lg sm:text-2xl font-black leading-relaxed sm:leading-snug text-white">
                “{content.mission.statement}”
              </p>

              {/* Personal Note */}
              <p className="mt-4 text-sm sm:text-base text-emerald-200/90 leading-relaxed max-w-2xl">
                {content.mission.quote}
              </p>

              {/* Closing Takeaway & Motto */}
              <div className="mt-6 pt-6 border-t border-emerald-500/20 w-full max-w-xl">
                <p className="text-xs sm:text-sm font-semibold text-slate-300">
                  {content.mission.closing}
                </p>

                <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-base sm:text-xl font-black text-emerald-400 tracking-wide">
                  <span>{content.mission.sloganTop}</span>
                  <span className="hidden sm:inline text-white/30">•</span>
                  <span className="text-white">{content.mission.sloganBottom}</span>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="#registration"
                  className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3.5 text-xs sm:text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400 hover:scale-105"
                >
                  <span>{content.mission.ctaAssessment}</span>
                </Link>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-3.5 text-xs sm:text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
                >
                  <MessageCircle className="size-4" />
                  <span>{content.mission.ctaWhatsapp}</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
