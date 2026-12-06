import { useState } from "react";
import { Gavel, UserMinus } from "lucide-react";

import Loader from "../../../../components/common/Loader";
import Modal from "../../../../components/common/Modal";
import ErrorMessage from "../../../../components/feedback/ErrorMessage";
import Toast from "../../../../components/feedback/Toast";
import { useApiResource } from "../../../../hooks/useApiResource";
import { addJudge, removeJudge, updateJudge } from "../../../../features/community/admin/manage/judgesService";
import { MemberAvatar, StatCard, Switch } from "../../../../features/community/admin/manage/manageControls";
import { numberFormat, useToastState } from "../../../../features/community/admin/manage/manageUtils";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Community admin > Judges: add judges for hackathons and competitions by email.
// A student account becomes a judge account (only the community judging area); a full admin is
// only listed with a title and is never downgraded.
export default function AdminCommunityJudges() {
  const { data, error, loading, refreshing, reload } = useApiResource("/admin/community/judges", undefined, null);
  const [toast, setToast, closeToast] = useToastState();
  const [busy, setBusy] = useState("");
  const [editing, setEditing] = useState(null); // { id, title }
  const [toRemove, setToRemove] = useState(null);

  const rows = data?.judges ?? [];

  async function toggleActive(judge) {
    setBusy(judge.id);
    try {
      await updateJudge(judge.id, { active: !judge.active });
      setToast({ type: "success", message: judge.active ? `${judge.name} is paused and left the judge lists.` : `${judge.name} is active again.` });
      reload();
    } catch (toggleError) {
      setToast({ type: "error", message: toggleError.message || "That didn't work. Please try again." });
    } finally {
      setBusy("");
    }
  }

  async function saveTitle(event) {
    event.preventDefault();
    const judge = rows.find((item) => item.id === editing.id);
    setBusy(editing.id);
    try {
      await updateJudge(editing.id, { title: editing.title.trim() });
      setToast({ type: "success", message: `Title updated for ${judge?.name ?? "the judge"}.` });
      setEditing(null);
      reload();
    } catch (saveError) {
      setToast({ type: "error", message: saveError.message || "The title could not be saved. Please try again." });
    } finally {
      setBusy("");
    }
  }

  return (
    <section className="admin-page community-admin cam-page">
      <header className="community-page-header">
        <div className="min-w-0">
          <span className="eyebrow">COMMUNITY MANAGEMENT</span>
          <h1>Judges</h1>
          <p>People who judge hackathons and competitions. Judges only see the events and submissions they are assigned to.</p>
        </div>
      </header>

      <AddJudgeForm
        onAdded={(result) => {
          const name = result?.judge?.name ?? "The judge";
          const message = result?.promoted
            ? `${name} is now a judge. They need to sign in again to open the judging area.`
            : result?.created ? `${name} is listed as a judge.` : `${name} was updated.`;
          setToast({ type: "success", message });
          reload();
        }}
      />

      {loading && <Loader label="Loading judges…" />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {data && (
        <>
          <div className="community-admin-stats cam-stats-4 cr-stagger">
            <StatCard label="Total" value={numberFormat.format(data.stats?.total ?? rows.length)} />
            <StatCard label="Judge accounts" value={numberFormat.format(data.stats?.judges ?? 0)} valueTone="purple" />
            <StatCard label="Admins judging" value={numberFormat.format(data.stats?.admins ?? 0)} />
            <StatCard label="Active" value={numberFormat.format(data.stats?.active ?? 0)} />
          </div>

          <section className={`ui-card community-admin-table-card${refreshing ? " is-refreshing" : ""}`} aria-busy={refreshing} aria-label="Judges">
            {rows.length === 0 ? (
              <div className="community-empty">
                <h2>No judges yet</h2>
                <p className="muted-text">Add a judge above by the email of their CodeRise account.</p>
              </div>
            ) : (
              <div className="community-table-wrap" tabIndex={0} role="region" aria-label="Judges table (scrolls sideways)">
                <table className="community-table cam-members-table">
                  <thead>
                    <tr>
                      <th scope="col">Judge</th>
                      <th scope="col">Title</th>
                      <th scope="col">Access</th>
                      <th scope="col" className="is-number">Hackathons</th>
                      <th scope="col" className="is-number">Competitions</th>
                      <th scope="col">Active</th>
                      <th scope="col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((judge, index) => (
                      <tr key={judge.id} className={judge.active ? undefined : "cam-row-suspended"}>
                        <th scope="row">
                          <span className="community-table-member">
                            <MemberAvatar name={judge.name} index={index} />
                            <span className="cam-member-name"><strong>{judge.name}</strong><small>{judge.email}</small></span>
                          </span>
                        </th>
                        <td>
                          {editing?.id === judge.id ? (
                            <form className="cam-row-actions" onSubmit={saveTitle}>
                              <label className="sr-only" htmlFor={`judge-title-${judge.id}`}>Title for {judge.name}</label>
                              <input id={`judge-title-${judge.id}`} className="ui-input" maxLength={80} value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} autoFocus />
                              <button type="submit" className="btn btn-primary btn-sm" disabled={busy === judge.id}>{busy === judge.id ? "Saving…" : "Save"}</button>
                              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(null)} disabled={busy === judge.id}>Cancel</button>
                            </form>
                          ) : (judge.title || <span className="muted-text">—</span>)}
                        </td>
                        <td>
                          {judge.kind === "judge"
                            ? <span className="community-tag tag-purple">Judge only</span>
                            : <span className="community-tag tag-neutral">Full admin</span>}
                        </td>
                        <td className="is-number">{judge.hackathons}</td>
                        <td className="is-number">{judge.competitions}</td>
                        <td>
                          <Switch checked={judge.active} disabled={busy === judge.id} onChange={() => toggleActive(judge)} label={`${judge.active ? "Pause" : "Activate"} ${judge.name}`} />
                        </td>
                        <td>
                          <div className="cam-row-actions">
                            {editing?.id !== judge.id && (
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing({ id: judge.id, title: judge.title })} aria-label={`Edit title for ${judge.name}`}>Edit title</button>
                            )}
                            {judge.canRemove && (
                              <button type="button" className="btn btn-outline btn-sm community-btn-danger-outline" onClick={() => setToRemove(judge)} aria-label={`Remove ${judge.name}`}>Remove</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      <RemoveJudgeDialog
        key={toRemove?.id ?? "none"}
        judge={toRemove}
        onCancel={() => setToRemove(null)}
        onConfirm={async () => {
          await removeJudge(toRemove.id);
          setToast({ type: "success", message: `${toRemove.name} is no longer a judge.` });
          setToRemove(null);
          reload();
        }}
      />
      <Toast message={toast?.message} type={toast?.type} onClose={closeToast} />
    </section>
  );
}

function AddJudgeForm({ onAdded }) {
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    const cleanEmail = email.trim();
    if (!EMAIL_PATTERN.test(cleanEmail)) { setError("Enter the email of the judge's CodeRise account."); return; }
    setBusy(true);
    setError("");
    try {
      const result = await addJudge({ email: cleanEmail, title: title.trim() });
      setEmail("");
      setTitle("");
      onAdded(result);
    } catch (addError) {
      setError(addError.message || "The judge could not be added. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ui-card community-admin-table-card" aria-labelledby="add-judge-heading">
      <form className="cam-table-filters" onSubmit={submit} noValidate>
        <h2 id="add-judge-heading" className="sr-only">Add a judge</h2>
        <div className="community-field cam-grow">
          <label htmlFor="judge-email" className="cam-label">Email</label>
          <input id="judge-email" type="email" className="ui-input" placeholder="judge@example.com" value={email} aria-invalid={Boolean(error)} aria-describedby={`judge-email-hint${error ? " judge-email-error" : ""}`} onChange={(event) => setEmail(event.target.value)} />
        </div>
        <div className="community-field">
          <label htmlFor="judge-title" className="cam-label">Title</label>
          <input id="judge-title" className="ui-input" placeholder="e.g. Lead judge" maxLength={80} value={title} onChange={(event) => setTitle(event.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary" disabled={busy}><Gavel size={17} aria-hidden="true" /> {busy ? "Adding…" : "Add judge"}</button>
      </form>
      <p id="judge-email-hint" className="muted-text">The person needs a CodeRise account with a verified email. Students become judge-only accounts and must sign in again.</p>
      {error && <p id="judge-email-error" className="field-error" role="alert">{error}</p>}
    </section>
  );
}

function RemoveJudgeDialog({ judge, onCancel, onConfirm }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      await onConfirm();
    } catch (removeError) {
      setError(removeError.message || "The judge could not be removed. Please try again.");
      setBusy(false);
    }
  }

  return (
    <Modal open={Boolean(judge)} onClose={busy ? undefined : onCancel} title={`Remove ${judge?.name ?? "judge"}?`} size="max-w-lg">
      <div className="community-delete-dialog cam-confirm">
        <span className="community-delete-icon" aria-hidden="true"><UserMinus size={22} /></span>
        <p>They will be removed from {judge?.hackathons ?? 0} hackathon(s) and {judge?.competitions ?? 0} competition(s), and their account goes back to a student account. Scores they already gave are kept.</p>
        {error && <p className="field-error" role="alert">{error}</p>}
        <div className="community-delete-actions">
          <button type="button" className="btn btn-outline btn-sm" onClick={onCancel} disabled={busy}>Cancel</button>
          <button type="button" className="btn btn-sm community-btn-danger" onClick={confirm} disabled={busy}>{busy ? "Removing…" : "Remove judge"}</button>
        </div>
      </div>
    </Modal>
  );
}
