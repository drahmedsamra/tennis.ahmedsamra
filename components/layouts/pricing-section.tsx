"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  FileText,
  Sparkles,
  Target,
  Trophy,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { cn } from "@/lib/utils";

type PricingSectionProps = {
  content: Dictionary["pricing"];
  locale?: Locale;
};

const planIcons: LucideIcon[] = [
  Zap,      // 0: Private Session (Hero / Most Popular)
  Target,   // 1: Assessment Session
  Users,    // 2: Academy Membership
  Trophy,   // 3: Rally / Match
  FileText, // 4: Technical Reports
];

export function PricingSection({ content, locale = "ar" }: PricingSectionProps) {
  const [showAllPlans, setShowAllPlans] = useState(false);
  const isRtl = locale === "ar";
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const firstPlan = content.items[0];
  const otherPlans = content.items.slice(1);

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="relative isolate overflow-hidden border-y border-emerald-600/20 bg-gradient-to-b from-[#ebf5ec] via-[#f3f9f4] to-[#ebf5ec] dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 py-16 sm:py-24 lg:py-28 shadow-[inset_0_4px_12px_rgba(0,0,0,0.03),inset_0_-4px_12px_rgba(0,0,0,0.03)]"
    >
      <div className="marketing-shell relative z-10">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-primary uppercase">
            <Sparkles className="size-3.5" aria-hidden />
            <span>{content.eyebrow}</span>
          </div>

          <h2
            id="pricing-heading"
            className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
          >
            {content.heading}
          </h2>

          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {content.introduction}
          </p>
        </div>

        {/* Collapsed View: First Plan Only (Private 1-on-1 Session) */}
        {!showAllPlans && firstPlan && (
          <div className="mx-auto mt-12 max-w-lg lg:mt-16">
            <PricingCard
              plan={firstPlan}
              icon={planIcons[0] ?? Zap}
              isPopular={firstPlan.popular}
              ArrowIcon={ArrowIcon}
              isRtl={isRtl}
              ctaText={firstPlan.popular ? content.ctaPopular : content.ctaText}
            />

            {/* Toggle Show More Plans Button */}
            {otherPlans.length > 0 && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllPlans(true)}
                  className="group inline-flex items-center gap-2 rounded-2xl border-2 border-emerald-600/30 bg-white dark:bg-slate-900 px-6 py-3.5 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300 shadow-md hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer"
                >
                  <span>
                    {isRtl
                      ? `عرض المزيد من الباقات والأسعار (+${otherPlans.length})`
                      : `Show More Plans & Pricing (+${otherPlans.length})`}
                  </span>
                  <ChevronDown className="size-4 text-emerald-600 dark:text-emerald-400 transition-transform duration-300" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Expanded View: All Plans */}
        {showAllPlans && (
          <div className="mt-12 space-y-6 lg:mt-16 lg:space-y-8 animate-in fade-in-50 duration-500">
            {/* Top Row: 3 Core Plans */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch lg:gap-8">
              {content.items.slice(0, 3).map((plan, idx) => {
                const Icon = planIcons[idx] ?? Zap;
                const isPopular = plan.popular;

                return (
                  <PricingCard
                    key={plan.name}
                    plan={plan}
                    icon={Icon}
                    isPopular={isPopular}
                    ArrowIcon={ArrowIcon}
                    isRtl={isRtl}
                    ctaText={isPopular ? content.ctaPopular : content.ctaText}
                  />
                );
              })}
            </div>

            {/* Bottom Row: 2 Specialized Plans */}
            {content.items.length > 3 && (
              <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-2 lg:gap-8">
                {content.items.slice(3).map((plan, idx) => {
                  const actualIndex = idx + 3;
                  const Icon = planIcons[actualIndex] ?? Trophy;

                  return (
                    <PricingCard
                      key={plan.name}
                      plan={plan}
                      icon={Icon}
                      isPopular={plan.popular}
                      ArrowIcon={ArrowIcon}
                      isRtl={isRtl}
                      ctaText={plan.popular ? content.ctaPopular : content.ctaText}
                    />
                  );
                })}
              </div>
            )}

            {/* Collapse Button when Expanded */}
            <div className="mt-8 flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setShowAllPlans(false)}
                className="group inline-flex items-center gap-2 rounded-2xl border-2 border-emerald-600/30 bg-white dark:bg-slate-900 px-6 py-3.5 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300 shadow-md hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer"
              >
                <span>{isRtl ? "عرض باقات أقل" : "Show Fewer Plans"}</span>
                <ChevronDown className="size-4 text-emerald-600 dark:text-emerald-400 rotate-180 transition-transform duration-300" />
              </button>
            </div>
          </div>
        )}

        {/* Bottom Trust Assurance Note */}
        <div className="mt-12 text-center text-xs font-medium text-muted-foreground">
          <p>
            {isRtl
              ? "جميع الحصص والبرامج التدريبية تُدار بإشراف ومتابعة الكابتن أحمد سمرة مباشرة."
              : "All coaching sessions & plans are managed under direct supervision of Coach Ahmed Samra."}
          </p>
        </div>
      </div>
    </section>
  );
}

type PricingCardProps = {
  plan: Dictionary["pricing"]["items"][number];
  icon: LucideIcon;
  isPopular?: boolean;
  ArrowIcon: LucideIcon;
  ctaText: string;
  isRtl?: boolean;
};

function PricingCard({
  plan,
  icon: Icon,
  isPopular = false,
  ArrowIcon,
  ctaText,
  isRtl = true,
}: PricingCardProps) {
  return (
    <div
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-3xl transition-all duration-300",
        isPopular
          ? "border-2 border-emerald-500 bg-gradient-to-b from-slate-950 via-[#071d12] to-slate-950 text-white shadow-[0_20px_50px_-10px_rgba(16,185,129,0.45)] ring-4 ring-emerald-500/25 hover:shadow-[0_25px_60px_-10px_rgba(16,185,129,0.65)] hover:ring-emerald-500/40 lg:-translate-y-2 lg:hover:-translate-y-3"
          : "border-2 border-emerald-600/20 bg-card p-6 shadow-[0_12px_32px_-10px_rgba(16,185,129,0.22)] hover:-translate-y-1.5 hover:border-emerald-500/50 hover:shadow-[0_22px_45px_-12px_rgba(16,185,129,0.4)] sm:p-8"
      )}
    >
      {/* Decorative Top Strip for All Cards */}
      <div
        className={cn(
          "absolute inset-x-0 top-0",
          isPopular
            ? "h-1.5 bg-gradient-to-r from-emerald-400 via-emerald-300 to-emerald-500"
            : "h-1 bg-gradient-to-r from-emerald-500/30 via-emerald-400/60 to-emerald-500/30"
        )}
      />

      {/* Popular Header Badge */}
      {isPopular ? (
        <div className="flex justify-end p-6 pb-0 sm:p-8 sm:pb-0">
          {plan.badge ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/90 px-3 py-1 text-xs font-extrabold tracking-wide text-slate-950 shadow-sm backdrop-blur">
              <Sparkles className="size-3" aria-hidden />
              {plan.badge}
            </span>
          ) : null}
        </div>
      ) : null}

      <div
        className={cn(
          "flex flex-1 flex-col",
          isPopular ? "p-6 pt-3 sm:p-8 sm:pt-4" : ""
        )}
      >
        {/* Card Header (Icon + Name + Non-popular Badge) */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex size-11 items-center justify-center rounded-2xl transition-all duration-300",
                isPopular
                  ? "bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/30"
                  : "border border-primary/20 bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-sm"
              )}
            >
              <Icon className="size-5" aria-hidden />
            </span>
            <div>
              <h3
                className={cn(
                  "text-lg font-bold sm:text-xl",
                  isPopular ? "text-white" : "text-foreground"
                )}
              >
                {plan.name}
              </h3>
              {plan.period ? (
                <p
                  className={cn(
                    "text-xs font-medium",
                    isPopular ? "text-emerald-400/80" : "text-muted-foreground"
                  )}
                >
                  {plan.period}
                </p>
              ) : null}
            </div>
          </div>

          {!isPopular && plan.badge ? (
            <span className="rounded-full border border-primary/20 bg-primary/5 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
              {plan.badge}
            </span>
          ) : null}
        </div>

        {/* Description */}
        <p
          className={cn(
            "mt-4 text-xs leading-relaxed sm:text-sm",
            isPopular ? "text-slate-300" : "text-muted-foreground"
          )}
        >
          {plan.description}
        </p>

        {/* Price Block */}
        <div
          className={cn(
            "mt-6 border-y py-4",
            isPopular ? "border-emerald-500/20" : "border-border/60"
          )}
        >
          <div className="flex items-baseline gap-1.5">
            <span
              className={cn(
                "text-3xl font-extrabold tracking-tight sm:text-4xl",
                isPopular ? "text-emerald-400" : "text-primary"
              )}
            >
              {plan.price}
            </span>
            {plan.currency ? (
              <span
                className={cn(
                  "text-sm font-semibold",
                  isPopular ? "text-slate-300" : "text-foreground"
                )}
              >
                {plan.currency}
              </span>
            ) : null}
          </div>
        </div>

        {/* Included Features List */}
        {plan.features && plan.features.length > 0 ? (
          <ul className="mt-6 flex-1 space-y-3">
            {plan.features.map((feature, fIdx) => (
              <li key={fIdx} className="flex items-start gap-2.5 text-xs sm:text-sm">
                <span
                  className={cn(
                    "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full",
                    isPopular
                      ? "bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/30"
                      : "bg-primary/10 text-primary"
                  )}
                >
                  <Check className="size-3" strokeWidth={3} aria-hidden />
                </span>
                <span
                  className={cn(
                    "leading-relaxed",
                    isPopular ? "text-slate-200" : "text-foreground"
                  )}
                >
                  {feature}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {/* CTA Button */}
      <div className={cn("mt-8 pt-2", isPopular ? "p-6 pt-0 sm:p-8 sm:pt-0" : "")}>
        <Link
          href="#register"
          className={cn(
            "group/btn inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold transition-all duration-200",
            isPopular
              ? "bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30 hover:bg-emerald-400 hover:shadow-xl hover:shadow-emerald-500/40 hover:scale-[1.01]"
              : "border border-emerald-600/30 bg-emerald-500/5 text-primary hover:border-primary hover:bg-primary hover:text-primary-foreground hover:shadow-md hover:shadow-emerald-600/25"
          )}
        >
          <span>{ctaText}</span>
          <ArrowIcon
            className={cn(
              "size-4 transition-transform duration-200",
              isRtl
                ? "group-hover/btn:-translate-x-1"
                : "group-hover/btn:translate-x-1"
            )}
            aria-hidden
          />
        </Link>
      </div>
    </div>
  );
}
