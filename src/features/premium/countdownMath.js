// Premium countdown ("X days left" / "renews on …"). The backend sends it as `premium`
// (src/community/premium/premiumTimeline.js); countdownFromSubscription() works out the same
// thing from the S28 subscription when an older backend doesn't send it.
//   { renews, renewsAt, endsAt, daysLeft, endingSoon, complimentary } | null

export const REMINDER_DAYS = 3;
const DAY_MS = 86400000;
const HOUR_MS = 3600000;

// Calendar days in Nigeria (UTC+1 all year), the same count as the reminder notification.
const lagosDay = (date) => Math.floor((new Date(date).getTime() + HOUR_MS) / DAY_MS);
export const daysLeftUntil = (date, now = new Date()) => Math.max(0, lagosDay(date) - lagosDay(now));

export function countdownFromSubscription(sub, now = new Date()) {
  if (!sub || sub.plan === "free" || !sub.renewsAt || new Date(sub.renewsAt) <= now) return null;
  const daysLeft = daysLeftUntil(sub.renewsAt, now);
  const renews = !sub.complimentary && sub.status === "active" && sub.pendingChange?.plan !== "free";
  return renews
    ? { renews: true, renewsAt: sub.renewsAt, endsAt: null, daysLeft, endingSoon: false, complimentary: false }
    : { renews: false, renewsAt: null, endsAt: sub.renewsAt, daysLeft, endingSoon: daysLeft <= REMINDER_DAYS, complimentary: Boolean(sub.complimentary) };
}

// "today" | "tomorrow" | "in 3 days"
export function whenWords(daysLeft) {
  if (daysLeft <= 0) return "today";
  if (daysLeft === 1) return "tomorrow";
  return `in ${daysLeft} days`;
}

// "3 days left" | "1 day left" | "Last day"
export function daysLeftWords(daysLeft) {
  if (daysLeft <= 0) return "Last day";
  return `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`;
}
