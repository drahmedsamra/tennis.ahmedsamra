"use client";

import type { FormEvent } from "react";
import { MessageCircle, Phone, Send, Sparkles, User } from "lucide-react";

import { contactInfo } from "@/config/contact";
import type { Dictionary } from "@/lib/i18n/get-dictionary";

type ContactSectionProps = {
  content: Dictionary["contact"];
};

export function ContactSection({ content }: ContactSectionProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const message = [
      `${content.form.name}: ${formData.get("name") ?? ""}`,
      `${content.form.phone}: ${formData.get("phone") ?? ""}`,
      `${content.form.message}: ${formData.get("message") ?? ""}`,
    ].join("\n");

    window.open(
      `${contactInfo.whatsappHref}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-950 py-10 sm:py-16"
    >
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        {/* Compact Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-bold tracking-wider text-emerald-800 dark:text-emerald-300 uppercase shadow-2xs">
            <Sparkles className="size-3 text-emerald-600 dark:text-emerald-400" />
            <span>{content.eyebrow}</span>
          </div>
          <h2
            id="contact-heading"
            className="mt-2.5 text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          >
            {content.heading}
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
            {content.introduction}
          </p>
        </div>

        {/* Compact Contact Hub Card */}
        <div className="mt-6 overflow-hidden rounded-2xl border-2 border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 sm:p-6 shadow-md shadow-slate-200/40 dark:shadow-none">
          {/* Direct Instant Action Buttons */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <a
              href={contactInfo.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs sm:text-sm font-bold text-white shadow-sm transition-all hover:bg-emerald-700 hover:shadow-md active:scale-[0.98]"
            >
              <MessageCircle className="size-4" />
              <span>{content.actions.whatsapp}</span>
            </a>

            <a
              href={contactInfo.phoneHref}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 text-xs sm:text-sm font-bold text-slate-900 dark:text-white shadow-2xs transition-all hover:bg-slate-100 dark:hover:bg-slate-700 active:scale-[0.98]"
            >
              <Phone className="size-4 text-emerald-600 dark:text-emerald-400" />
              <span>{content.actions.call} ({contactInfo.phoneDisplay})</span>
            </a>
          </div>

          {/* Subtle Divider */}
          <div className="relative my-4 flex items-center justify-center">
            <div className="w-full border-t border-slate-200 dark:border-slate-700/80" />
            <span className="absolute bg-slate-50/90 dark:bg-slate-900/90 px-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              أو أرسل رسالة سريعة
            </span>
          </div>

          {/* Streamlined Compact Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="relative">
                <User className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder={content.form.name}
                  className="h-10 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 pe-3 ps-9 text-xs sm:text-sm text-slate-900 dark:text-white outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="relative">
                <Phone className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  placeholder={content.form.phone}
                  className="h-10 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 pe-3 ps-9 text-xs sm:text-sm text-slate-900 dark:text-white outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <textarea
                id="contact-message"
                name="message"
                rows={2}
                required
                placeholder={content.form.messagePlaceholder}
                className="w-full resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-xs sm:text-sm text-slate-900 dark:text-white outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <button
              type="submit"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-emerald-600 px-4 text-xs sm:text-sm font-bold text-white shadow-2xs transition hover:bg-slate-800 dark:hover:bg-emerald-500 active:scale-[0.99] cursor-pointer"
            >
              <Send className="size-3.5" />
              <span>{content.form.submit}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
