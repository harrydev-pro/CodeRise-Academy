import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Award, CheckCircle2, Circle } from "lucide-react";

import { useApiResource } from "../../hooks/useApiResource";
import { claimCertificate } from "./certificateService";
import "../../styles/learning-certificate.css";

// Track page card: progress toward the course certificate, "Get your certificate" when the
// learner is eligible, and "View certificate" once it is issued. The server decides eligibility
// (every published topic completed and every published project approved).
export default function CertificateProgressCard({ trackId }) {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useApiResource(`/learning/tracks/${encodeURIComponent(trackId)}/certificate`, undefined, null);
  const [busy, setBusy] = useState(false);
  const [claimError, setClaimError] = useState("");

  if (loading || error || !data?.status) return null;
  const { status, certificate } = data;
  if (!certificate && status.totalTopics === 0) return null;
  const certificatePath = `/free-learning/${encodeURIComponent(trackId)}/certificate`;

  async function claim() {
    setBusy(true);
    setClaimError("");
    try {
      await claimCertificate(trackId);
      navigate(certificatePath);
    } catch (claimFailure) {
      setClaimError(claimFailure.message || "Your certificate could not be issued. Please try again.");
      reload();
    } finally {
      setBusy(false);
    }
  }

  if (certificate) {
    return (
      <section className="ui-card lc-progress-card is-earned" aria-labelledby="lc-card-title">
        <div className="lc-progress-head">
          <span className="lc-progress-icon"><Award size={22} aria-hidden="true" /></span>
          <div>
            <h2 id="lc-card-title">You earned your certificate</h2>
            <p className="muted-text">Certificate no. {certificate.certificateNumber}</p>
          </div>
        </div>
        <div className="lc-progress-actions">
          <Link to={certificatePath} className="btn btn-primary"><Award size={17} aria-hidden="true" /> View certificate</Link>
        </div>
      </section>
    );
  }

  const items = [
    ...status.levels.map((level) => ({ key: `level-${level.id}`, done: level.completed, label: `${level.title}: ${level.completedTopics}/${level.totalTopics} topics` })),
    ...(status.levels.reduce((sum, level) => sum + level.totalTopics, 0) < status.totalTopics
      ? [{ key: "topics", done: status.completedTopics === status.totalTopics, label: `All topics: ${status.completedTopics}/${status.totalTopics}` }]
      : []),
    ...(status.totalProjects > 0
      ? [{ key: "projects", done: status.approvedProjects === status.totalProjects, label: `Projects approved: ${status.approvedProjects}/${status.totalProjects}` }]
      : []),
  ];

  return (
    <section className="ui-card lc-progress-card" aria-labelledby="lc-card-title">
      <div className="lc-progress-head">
        <span className="lc-progress-icon"><Award size={22} aria-hidden="true" /></span>
        <div>
          <h2 id="lc-card-title">{status.eligible ? "Your certificate is ready" : "Earn your course certificate"}</h2>
          <p className="muted-text">
            {status.eligible
              ? "You completed every level of this course. Claim your CodeRise Academy certificate."
              : `Complete every topic in every level${status.totalProjects ? " and get each project approved" : ""} to earn a certificate.`}
          </p>
        </div>
      </div>
      <div className="ui-progress" role="progressbar" aria-label="Progress toward the certificate" aria-valuenow={status.percentage} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ width: `${status.percentage}%` }} />
      </div>
      <ul className="lc-checklist">
        {items.map((item) => (
          <li key={item.key}>
            {item.done ? <CheckCircle2 size={18} className="is-done" aria-hidden="true" /> : <Circle size={18} className="is-todo" aria-hidden="true" />}
            <span>{item.label}</span>
            <span className="sr-only">{item.done ? "Done" : "Not done yet"}</span>
          </li>
        ))}
      </ul>
      {claimError && <p className="field-error" role="alert">{claimError}</p>}
      {status.eligible && (
        <div className="lc-progress-actions">
          <button type="button" className="btn btn-primary" onClick={claim} disabled={busy}>
            <Award size={17} aria-hidden="true" /> {busy ? "Issuing your certificate…" : "Get your certificate"}
          </button>
        </div>
      )}
    </section>
  );
}
