// Formatting helpers shared by the Premium screens (S26–S28).

// All Premium prices are in naira (the API keeps its old "...Usd" field names).
const usdFormat = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const usdWholeFormat = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 0, maximumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });

// Naira, whole amounts without kobo: "₦7,500", "₦7,500.50".
export const formatUsd = (value) => formatPrice(value);

// Drops ".00" on whole amounts, as the plan cards do: "₦75,000", "₦7,500.50".
export const formatPrice = (value) => (Number.isInteger(Number(value)) ? usdWholeFormat.format(Number(value)) : usdFormat.format(Number(value) || 0));

export const formatDate = (iso) => (iso ? dateFormat.format(new Date(iso)) : "—");

export const cycleWord = (cycle) => (cycle === "yearly" ? "year" : "month");

export function yearlySavingPercent(plan) {
  if (!plan?.monthlyUsd || !plan?.yearlyUsd) return 0;
  return Math.round((1 - plan.yearlyUsd / (plan.monthlyUsd * 12)) * 100);
}

export const yearlySavingUsd = (plan) => Math.round((plan.monthlyUsd * 12 - plan.yearlyUsd) * 100) / 100;

// Premium Plus is retired: old "plus" subscriptions show as Premium.
export const planDisplayName = (plan, name) => (plan === "free" ? "Free" : `CodeRise ${plan === "plus" ? "Premium" : name ?? "Premium"}`);
