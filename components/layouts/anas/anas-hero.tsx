import Image from "next/image";
import Link from "next/link";
import { Activity, ArrowDown, Award, BarChart3, KeyRound, Sparkles, UserPlus } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";

type AnasHeroProps = {
  locale: Locale;
};

export function AnasHero({ locale }: AnasHeroProps) {
  const isRtl = locale === "ar";

  const badges = [
    {
      icon: Activity,
      title: "تحليل فني وبايوميكانيكس",
      desc: "تصحيح دقيق للضربات والتكنيك الحركي",
    },
    {
      icon: BarChart3,
      title: "تقارير رقمية وإحصاءات",
      desc: "تحليل الأداء ونقاط القوة والضعف في المباريات",
    },
    {
      icon: Award,
      title: "إشراف تدريبي متكامل",
      desc: "متابعة ميدانية وبدنية مشتركة لصناعة الأبطال",
    },
  ];

  return (
    <section
      id="anas-hero"
      className="relative isolate overflow-hidden border-b border-emerald-600/20 bg-gradient-to-b from-white via-emerald-50/20 to-white dark:from-slate-950 dark:via-slate-900/40 dark:to-slate-950 py-12 sm:py-16 lg:py-20"
    >
      {/* Decorative Tennis Background Grids */}
      <div
        aria-hidden
        className="court-mark absolute -start-24 top-10 hidden size-96 opacity-40 lg:block pointer-events-none"
      />
      <div
        aria-hidden
        className="court-mark absolute -end-24 bottom-10 hidden size-96 opacity-40 lg:block pointer-events-none"
      />

      <div className="marketing-shell relative z-10">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Text & Marketing Column */}
          <div className="lg:col-span-7 text-start">
            {/* Partnership Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300 shadow-2xs">
              <Sparkles className="size-3.5 text-emerald-600" />
              <span>شراكة تدريبية • تحليل أداء تخصصي</span>
            </div>

            {/* Main Headline */}
            <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl leading-tight sm:leading-tight">
              كابتن أحمد سمرة <span className="text-emerald-600 dark:text-emerald-400">&</span> كابتن أنس
            </h1>

            <p className="mt-2 text-lg sm:text-xl font-bold text-emerald-800 dark:text-emerald-300">
              منصة تدريب، متابعة، وتحليل أداء لاعبي التنس
            </p>

            {/* Targeted Marketing Description */}
            <p className="mt-4 text-sm sm:text-base leading-relaxed sm:leading-8 text-slate-600 dark:text-slate-300">
              مرحباً بكم في المنصة الرقمية المخصصة للاعبي التنس المتدربين مع{" "}
              <strong className="text-slate-900 dark:text-white font-black">الكابتن أحمد سمرة والكابتن أنس</strong>.
              هنا تجتمع الخبرة الميدانية مع التحليل العلمي الدقيق لبيانات اللاعبين، إحصاءات المباريات، وتقارير
              التطور الفني والبدني المعتمدة، مع إمكانية انضمام وتسجيل اللاعبين الجدد لبرامج التدريب المشتركة.
            </p>

            {/* Quick Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="#player-portal"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-emerald-600 px-6 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:bg-slate-800 dark:hover:bg-emerald-500 hover:scale-[1.02] active:scale-100"
              >
                <KeyRound className="size-4" />
                <span>الدخول بكود اللاعب</span>
                <ArrowDown className="size-4 opacity-70" />
              </Link>

              <Link
                href="#register"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-emerald-600/30 bg-emerald-50/60 dark:bg-slate-800 px-6 text-sm font-bold text-emerald-900 dark:text-emerald-200 transition hover:border-emerald-600 hover:bg-emerald-100/60 dark:hover:bg-slate-700 hover:scale-[1.02] active:scale-100"
              >
                <UserPlus className="size-4 text-emerald-700 dark:text-emerald-400" />
                <span>تسجيل لاعب جديد</span>
              </Link>
            </div>

            {/* Key Pillars */}
            <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3 border-t border-slate-200/90 dark:border-slate-800 pt-6">
              {badges.map((b, idx) => {
                const Icon = b.icon;
                return (
                  <div key={idx} className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <div className="flex size-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                        <Icon className="size-4" />
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                        {b.title}
                      </h4>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                      {b.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Photo Column */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-sm sm:max-w-md">
              {/* Glow Accent */}
              <div className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-emerald-500/20 via-teal-400/20 to-emerald-600/20 blur-xl" />

              {/* Photo Frame */}
              <div className="relative overflow-hidden rounded-3xl border-4 border-white dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl">
                <Image
                  src="/images/anas/ahmed-samra-anas.webp"
                  alt="كابتن أحمد سمرة وكابتن أنس على أرض الملعب بالبطولات"
                  width={633}
                  height={829}
                  sizes="(max-width: 640px) 90vw, (max-width: 1024px) 400px, 450px"
                  className="w-full object-cover object-center aspect-[633/829]"
                  priority
                  fetchPriority="high"
                  loading="eager"
                  quality={85}
                  placeholder="blur"
                  blurDataURL="data:image/webp;base64,UklGRooAAABXRUJQVlA4IH4AAADwAwCdASoQABUAPzmGuVOvKSWisAgB4CcJZgCsACICaMzGQ0LtlrsAAP4nbFgeTSZ8g+TZRBWE5UVziVYmKizxGtapKGnV/jozMIgYU49d5L2ilSDsATAm+LhzrwiKTAdwIqPCX/WGjfrzG86zd2M678xR6BIKouFufzwAAAA="
                />

                {/* Caption Bar */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/60 to-transparent p-5 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-emerald-400">
                        شراكة تدريبية احترافية
                      </p>
                      <p className="text-sm font-bold text-white">
                        كابتن أحمد سمرة • كابتن أنس
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white/90">
                      تنس مصر
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
