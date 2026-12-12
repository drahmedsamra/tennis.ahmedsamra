import type { PlayerPackageWithUsage } from "@/types/packages";

type BillableReport = {
  package_id?: string | null;
  price?: number | null;
  is_paid?: boolean | null;
};

export function formatMoney(value: number) {
  return `${value.toLocaleString("en-US", { maximumFractionDigits: 2 })} ج`;
}

export function packageRemaining(pkg: PlayerPackageWithUsage) {
  return Math.max(0, pkg.price - pkg.paid_amount);
}

export type PaymentStatus = "paid" | "partial" | "unpaid";

export function packagePaymentStatus(pkg: PlayerPackageWithUsage): PaymentStatus {
  if (pkg.paid_amount <= 0) return "unpaid";
  return pkg.paid_amount >= pkg.price ? "paid" : "partial";
}

/** Single sessions (not in a package) that have a cost and are not paid. */
export function unpaidSingleSessions<T extends BillableReport>(reports: T[]) {
  return reports.filter(
    (r) => !r.package_id && r.price != null && r.price > 0 && !r.is_paid,
  );
}

export function billingSummary(
  packages: PlayerPackageWithUsage[],
  reports: BillableReport[],
) {
  const packagesRemaining = packages.reduce(
    (sum, p) => sum + packageRemaining(p),
    0,
  );
  const unpaid = unpaidSingleSessions(reports);
  const singlesRemaining = unpaid.reduce((sum, r) => sum + (r.price ?? 0), 0);

  return {
    packagesRemaining,
    singlesRemaining,
    unpaidSinglesCount: unpaid.length,
    totalRemaining: packagesRemaining + singlesRemaining,
  };
}
