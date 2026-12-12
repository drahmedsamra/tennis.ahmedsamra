import {
  FileText,
  Images,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
  Video,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type CoachNavItem = {
  title: string;
  shortTitle?: string;
  href: string;
  icon: LucideIcon;
  adminOnly?: boolean;
};

export const coachNavItems: CoachNavItem[] = [
  {
    title: "لوحة التحكم",
    shortTitle: "الرئيسية",
    href: "/coach",
    icon: LayoutDashboard,
  },
  {
    title: "طلبات التسجيل",
    shortTitle: "الطلبات",
    href: "/coach/registrations",
    icon: UserPlus,
  },
  {
    title: "معرض الصور",
    shortTitle: "المعرض",
    href: "/coach/gallery",
    icon: Images,
  },
  {
    title: "اللاعبون",
    shortTitle: "اللاعبون",
    href: "/coach/players",
    icon: Users,
  },
  {
    title: "التقارير والسيشنز",
    shortTitle: "التقارير",
    href: "/coach/reports",
    icon: FileText,
  },
  {
    title: "الفيديوهات",
    shortTitle: "الفيديوهات",
    href: "/coach/videos",
    icon: Video,
  },
  {
    title: "طرق الدفع",
    shortTitle: "الدفع",
    href: "/coach/payment-methods",
    icon: Wallet,
  },
  {
    title: "المساعد الذكي",
    shortTitle: "الذكي",
    href: "/coach/ai",
    icon: Sparkles,
  },
  {
    title: "المدربون",
    shortTitle: "المدربون",
    href: "/coach/coaches",
    icon: ShieldCheck,
    adminOnly: true,
  },
];

export function isCoachNavActive(pathname: string, href: string) {
  if (href === "/coach") {
    return pathname === "/coach";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
