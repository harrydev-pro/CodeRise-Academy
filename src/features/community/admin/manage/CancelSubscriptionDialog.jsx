import { useState } from "react";

import Modal from "../../../../components/common/Modal";
import { cancelAdminSubscription } from "./adminManageService";
import { fullDate } from "./manageUtils";

// Cancel a member's Premium from A22 Subscriptions. "At the end of the paid period" stops renewals
// and the member keeps Premium until the date shown (the same as the member's own Cancel button).
// "End now" removes access immediately; it is the only choice for complimentary Premium and for a
// subscription that is already set to end. Paystack renewals stop either way. No refund is made
// here: refunds are done in the Paystack dashboard. The member is notified and the reason is logged.
const REASONS = ["Member asked to cancel", "Payment dispute or chargeback", "Breach of community rules", "Duplicate subscription", "Other"];

export default function CancelSubscriptionDialog({ subscription, sample, onClose, onCancelled }) {
  const complimentary = subscription.cycle === "complimentary";
  const periodEndAllowed = !complimentary && !subscription.cancelling;
  const [when, setWhen] = useState(periodEndAllowed ? "period_end" : "now");
  const [reason, setReason] = useState(REASONS[0]);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const endDate = fullDate.format(new Date(subscription.endsAt));

  async function submit(event) {
    event.preventDefault();
    if (reason === "Other" && !note.trim()) {
      setError("Explain the reason in the note.");
      document.getElementById("cancel-sub-note")?.focus();
      return;
    }
    setBusy(true);
    setError("");
    try {
      const fullReason = note.trim() ? `${reason}: ${note.trim()}` : reason;
      await cancelAdminSubscription(subscription.id, { when, reason: fullReason.slice(0, 500) }, { sample });
      onCancelled(when === "now"
        ? `${subscription.name}'s Premium has ended. They will not be charged again.`
        : `${subscription.name}'s Premium will not renew. They keep access until ${endDate}.`);
    } catch (cancelError) {
      setError(cancelError.message || "The subscription could not be cancelled. Please try again.");
      setBusy(false);
    }
  }

  return (
    <Modal open onClose={busy ? undefined : onClose} title={`Cancel Premium for ${subscription.name}?`} description="The member is notified and the reason is kept in the activity log. No refund is made automatically." size="max-w-lg">
      <form className="cam-dialog-form" onSubmit={submit} noValidate>
        <fieldset className="community-field cam-cancel-when">
          <legend className="cam-label">When should it end?</legend>
          {periodEndAllowed && (
            <label className={`cam-radio${when === "period_end" ? " is-checked" : ""}`}>
              <input type="radio" name="cancel-when" value="period_end" checked={when === "period_end"} onChange={() => setWhen("period_end")} />
              <span><strong>At the end of the paid period</strong><small>Renewals stop now. They keep Premium until {endDate}.</small></span>
            </label>
          )}
          <label className={`cam-radio${when === "now" ? " is-checked" : ""}`}>
            <input type="radio" name="cancel-when" value="now" checked={when === "now"} onChange={() => setWhen("now")} />
            <span><strong>End now</strong><small>Premium access is removed immediately{complimentary ? "." : " and renewals stop."}</small></span>
          </label>
          {subscription.cancelling && <p className="muted-text">This subscription is already set to end on {endDate}.</p>}
        </fieldset>
        <div className="community-field">
          <label htmlFor="cancel-sub-reason" className="cam-label">Reason</label>
          <select id="cancel-sub-reason" className="ui-input" value={reason} onChange={(event) => setReason(event.target.value)} disabled={busy}>
            {REASONS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>
        <div className="community-field">
          <label htmlFor="cancel-sub-note" className="cam-label">Note{reason !== "Other" && <span className="community-field-optional"> (optional)</span>}</label>
          <textarea id="cancel-sub-note" className="ui-input" rows={2} maxLength={400} value={note} onChange={(event) => setNote(event.target.value)} disabled={busy} />
        </div>
        {!complimentary && <p className="muted-text">To give money back, refund the payment in your Paystack dashboard.</p>}
        {sample && <p className="community-sample-notice">Sample mode: this changes this browser tab only.</p>}
        {error && <p className="field-error" role="alert">{error}</p>}
        <div className="community-delete-actions">
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose} disabled={busy}>Keep subscription</button>
          <button type="submit" className="btn btn-sm community-btn-danger" disabled={busy}>{busy ? "Cancelling…" : when === "now" ? "End Premium now" : "Cancel renewal"}</button>
        </div>
      </form>
    </Modal>
  );
}
