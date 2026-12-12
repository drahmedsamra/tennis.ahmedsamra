import "../../globals.css";

import { getLocaleFontClass } from "@/lib/fonts";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = "ar";

  return (
    <html
      lang={locale}
      dir="rtl"
      data-locale={locale}
      className={`${getLocaleFontClass(locale)} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-slate-100">{children}</body>
    </html>
  );
}
