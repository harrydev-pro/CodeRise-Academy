import { useEffect, useRef, useState } from "react";
import { Check, Copy, Gift, MessageCircle } from "lucide-react";

import { getMyReferrals, whatsappShareUrl } from "./referralService";
import "../../../styles/community-referrals.css";

const numberFormat = new Intl.NumberFormat();

// "Refer a friend" card: the member's link, copy + WhatsApp share, successful referrals and
// points earned. Friends count once they verify their email and start learning. Hidden if the API fails.
export default function ReferFriendCard() {
  const [state, setState] = useState({ status: "loading", data: null });
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    let active = true;
    getMyReferrals()
      .then((data) => active && setState({ status: "ready", data }))
      .catch(() => active && setState({ status: "error", data: null }));
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  if (state.status === "error") return null;
  const data = state.data;

  async function copyLink() {
    if (!data?.link) return;
    try {
      await navigator.clipboard.writeText(data.link);
      setCopied(true);
    } catch {
      inputRef.current?.select();
    }
  }

  return (
    <section className="community-card community-referral" aria-labelledby="refer-title">
      <div className="community-card-header">
        <h2 id="refer-title"><Gift size={18} aria-hidden="true" className="community-referral-icon" /> Refer a friend</h2>
      </div>
      <p className="community-referral-lead">
        Invite friends to CodeRise. You earn <strong>{numberFormat.format(data?.pointsPerReferral ?? 500)} points</strong> when they sign up with your link, verify their email and then pass a quiz or get a Community project approved. Up to 3 rewards a day and 20 every 30 days. If that project approval is later withdrawn, the points are taken back.
      </p>
      {state.status === "loading" ? (
        <p className="muted-text" role="status">Loading your link…</p>
      ) : (
        <>
          <label className="community-referral-label" htmlFor="referral-link">Your referral link</label>
          <div className="community-referral-link">
            <input id="referral-link" ref={inputRef} type="text" readOnly value={data.link} onFocus={(event) => event.target.select()} />
            <button type="button" className="btn btn-outline btn-sm" onClick={copyLink}>
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <span className="sr-only" role="status">{copied ? "Referral link copied" : ""}</span>
          <p className="community-referral-code">Code: <strong>{data.code}</strong></p>
          <a className="btn btn-sm community-referral-whatsapp" href={whatsappShareUrl(data.link)} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={16} aria-hidden="true" /> Share on WhatsApp
          </a>
          <dl className="community-referral-stats">
            <div>
              <dt>Friends joined</dt>
              <dd>{numberFormat.format(data.successful)}</dd>
            </div>
            <div>
              <dt>Points earned</dt>
              <dd>{numberFormat.format(data.pointsEarned)}</dd>
            </div>
          </dl>
          {data.pending > 0 && (
            <p className="muted-text community-referral-pending">
              {data.pending} {data.pending === 1 ? "friend has" : "friends have"} signed up but not verified their email or started learning yet.
            </p>
          )}
        </>
      )}
    </section>
  );
}
