"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { cn } from "@/lib/utils";

type StorySectionProps = {
  content: Dictionary["story"];
  locale: Locale;
};

export function StorySection({ content, locale }: StorySectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isRtl = locale === "ar";

  return (
    <section
      id="story"
      aria-labelledby="story-heading"
      className="relative isolate scroll-mt-14 overflow-hidden border-b border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-950 py-12 sm:py-16 lg:scroll-mt-16"
    >
      {/* Invisible anchor for #about */}
      <span id="about" className="sr-only" />

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Section Header & First 3 Lines */}
        <div className="text-center">
          <p className="text-xs sm:text-sm font-semibold tracking-wider text-emerald-700 dark:text-emerald-400 uppercase">
            {content.eyebrow}
          </p>

          <h2
            id="story-heading"
            className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-slate-900 dark:text-white"
          >
            {content.heading}
          </h2>

          {/* First 3 lines (the intro) */}
          <p className="mt-4 text-sm sm:text-base leading-relaxed sm:leading-8 text-slate-700 dark:text-slate-300 font-medium max-w-2xl mx-auto">
            {content.intro}
          </p>
        </div>

        {/* Toggle Expand Button right after first 3 lines */}
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="group inline-flex items-center gap-2 rounded-2xl border-2 border-emerald-600/30 bg-emerald-50/60 dark:bg-slate-900 px-6 py-3 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300 shadow-xs hover:border-emerald-500 hover:bg-emerald-100/60 dark:hover:bg-slate-800 hover:shadow-md transition-all duration-300 cursor-pointer"
          >
            <span>
              {isExpanded
                ? (content.showLess || (isRtl ? "عرض أقل" : "Show Less"))
                : (content.showMore || (isRtl ? "اقرأ القصة كاملة (عرض المزيد)" : "Read Full Story (Show More)"))}
            </span>
            <ChevronDown
              className={cn(
                "size-4 text-emerald-600 dark:text-emerald-400 transition-transform duration-300",
                isExpanded && "rotate-180"
              )}
            />
          </button>
        </div>

        {/* The Full Story Divided into Milestones (محطات) */}
        {isExpanded && (
          <div className="mt-10 space-y-6 sm:space-y-8 animate-in fade-in-50 duration-500">
            {content.chapters.map((chapter) => (
              <article
                key={chapter.id}
                className="relative overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 p-5 sm:p-7 shadow-xs"
              >
                <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800 pb-3">
                  <span className="inline-flex items-center rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                    {chapter.badge}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">
                    {isRtl ? `المحطة ${chapter.step}` : `Milestone ${chapter.step}`}
                  </span>
                </div>

                <h3 className="mt-4 text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {chapter.title}
                </h3>

                <p className="mt-3 text-sm sm:text-base leading-relaxed sm:leading-8 text-slate-700 dark:text-slate-300 whitespace-pre-line font-normal">
                  {chapter.text}
                </p>
              </article>
            ))}

            {/* Bottom Collapse Button */}
            <div className="pt-4 flex justify-center">
              <button
                type="button"
                onClick={() => setIsExpanded(false)}
                className="group inline-flex items-center gap-2 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 hover:border-emerald-500 hover:text-emerald-700 transition cursor-pointer"
              >
                <span>{content.showLess || (isRtl ? "عرض أقل" : "Show Less")}</span>
                <ChevronDown className="size-4 rotate-180 text-slate-500" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
