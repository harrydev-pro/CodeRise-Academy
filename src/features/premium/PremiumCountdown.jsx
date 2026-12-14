import { Link } from "react-router-dom";
import { CalendarClock, Crown, RefreshCw } from "lucide-react";

import { formatDate } from "./premiumFormat";
import { daysLeftWords, whenWords } from "./countdownMath";
import "../../styles/premium-countdown.css";

// "X days left" for Premium that ends (prizes, admin grants, cancelled plans, failed renewals)
// or "Renews on …" for a paid plan that renews. `countdown` comes from countdownMath.js.
// variant "page" (Subscription) or "card" (dashboard, with a link to the Subscription page).
export default function PremiumCountdown({ countdown, variant = "page", action = true }) {
  if (!countdown) return null;

  if (countdown.renews) {
    return (
      <div className={`pc-countdown is-renews pc-${variant}`} role="status">
        <RefreshCw size={18} aria-hidden="true" />
        <p>
          <strong>Premium renews {whenWords(countdown.daysLeft)}</strong>
          <span>Next payment on {formatDate(countdown.renewsAt)}. Nothing ends.</span>
        </p>
        {variant === "card" && <Link className="text-link pc-link" to="/account/subscription">Manage</Link>}
      </div>
    );
  }

  const soon = countdown.endingSoon;
  return (
    <div className={`pc-countdown pc-${variant}${soon ? " is-soon" : ""}`} role={soon ? "alert" : "status"}>
      {soon ? <CalendarClock size={20} aria-hidden="true" /> : <Crown size={20} aria-hidden="true" />}
      <p>
        <strong>
          <span className="pc-days">{daysLeftWords(countdown.daysLeft)}</span> of Premium
        </strong>
        <span>
          {soon ? `Your Premium ends ${whenWords(countdown.daysLeft)}, on ${formatDate(countdown.endsAt)}.` : `Your Premium ends on ${formatDate(countdown.endsAt)}.`}
          {" "}{countdown.complimentary ? "It was a gift, so you won't be charged." : ""}
        </span>
      </p>
      {action && (soon || variant === "card") && (
        <Link className={soon ? "btn btn-primary btn-sm pc-link" : "text-link pc-link"} to={soon ? "/premium" : "/account/subscription"}>
          {soon ? "Keep Premium" : "Details"}
        </Link>
      )}
    </div>
  );
}
