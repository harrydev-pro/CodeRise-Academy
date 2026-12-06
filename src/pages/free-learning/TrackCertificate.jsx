import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Award, Download, Link2, Printer } from "lucide-react";

import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/feedback/ErrorMessage";
import Toast from "../../components/feedback/Toast";
import { useApiResource } from "../../hooks/useApiResource";
import CourseCertificate from "../../features/free-learning/CourseCertificate";
import { claimCertificate, getCertificateDownload } from "../../features/free-learning/certificateService";

// /free-learning/:trackId/certificate: the learner's course certificate, with print, PDF download
// (the backend's printable page, "Save as PDF") and the public verification link.
export default function TrackCertificate() {
  const { trackId } = useParams();
  const { data, loading, error, reload } = useApiResource(`/learning/tracks/${encodeURIComponent(trackId)}/certificate`, undefined, null);
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState(null);
  const trackPath = `/free-learning/${encodeURIComponent(trackId)}`;

  if (loading) return <div className="page-container"><Loader label="Loading your certificate…" /></div>;
  if (error && !/not found/i.test(error)) return <div className="page-container"><ErrorMessage message={error} onRetry={reload} /></div>;
  if (!data?.status) {
    return <div className="page-container"><EmptyState title="Learning track not found" description="This track may have been removed." actionLabel="Browse learning tracks" actionHref="/free-learning" /></div>;
  }
  const { status, certificate } = data;

  async function claim() {
    setBusy("claim");
    try {
      await claimCertificate(trackId);
      reload();
    } catch (claimError) {
      setToast({ type: "error", message: claimError.message || "Your certificate could not be issued." });
    } finally {
      setBusy("");
    }
  }

  async function download() {
    // Open the tab first (inside the click) so pop-up blockers allow it, then point it at the link.
    const tab = window.open("", "_blank");
    setBusy("download");
    try {
      const result = await getCertificateDownload(certificate.id);
      if (!result?.url) throw new Error("The download link could not be created.");
      if (tab) {
        tab.opener = null;
        tab.location.href = result.url;
      } else {
        window.location.assign(result.url);
      }
    } catch (downloadError) {
      tab?.close();
      setToast({ type: "error", message: downloadError.message || "The certificate could not be downloaded." });
    } finally {
      setBusy("");
    }
  }

  function print() {
    const done = () => { document.body.classList.remove("lc-printing"); window.removeEventListener("afterprint", done); };
    document.body.classList.add("lc-printing");
    window.addEventListener("afterprint", done);
    window.print();
  }

  async function copyVerifyLink() {
    try {
      await navigator.clipboard.writeText(certificate.verifyUrl);
      setToast({ type: "success", message: "Verification link copied." });
    } catch {
      setToast({ type: "error", message: "The link could not be copied." });
    }
  }

  if (!certificate) {
    return (
      <div className="page-container free-learning-shell">
        <Link to={trackPath} className="back-link"><ArrowLeft size={17} aria-hidden="true" /> Back to {status.courseTitle}</Link>
        <EmptyState
          title={status.eligible ? "Your certificate is ready to claim" : "Certificate not earned yet"}
          description={status.eligible
            ? "You completed every level of this course."
            : `You have completed ${status.completedTopics} of ${status.totalTopics} topics${status.totalProjects ? ` and ${status.approvedProjects} of ${status.totalProjects} projects are approved` : ""}. Finish the course to earn your certificate.`}
          actionLabel={status.eligible ? undefined : "Continue learning"}
          actionHref={status.eligible ? undefined : trackPath}
        />
        {status.eligible && (
          <div className="lc-progress-actions" style={{ justifyContent: "center" }}>
            <button type="button" className="btn btn-primary" onClick={claim} disabled={Boolean(busy)}>
              <Award size={17} aria-hidden="true" /> {busy ? "Issuing your certificate…" : "Get your certificate"}
            </button>
          </div>
        )}
        <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
      </div>
    );
  }

  return (
    <div className="page-container free-learning-shell">
      <Link to={trackPath} className="back-link"><ArrowLeft size={17} aria-hidden="true" /> Back to {certificate.courseTitle}</Link>
      <div className="lc-page-actions">
        <div>
          <span className="eyebrow">COURSE CERTIFICATE</span>
          <h1>Congratulations, {certificate.learnerName.split(" ")[0] || "learner"}!</h1>
        </div>
        <div className="lc-buttons">
          <button type="button" className="btn btn-primary" onClick={download} disabled={Boolean(busy)}>
            <Download size={17} aria-hidden="true" /> {busy === "download" ? "Preparing…" : "Download PDF"}
          </button>
          <button type="button" className="btn btn-outline" onClick={print}><Printer size={17} aria-hidden="true" /> Print</button>
          {certificate.verifyUrl && (
            <button type="button" className="btn btn-outline" onClick={copyVerifyLink}><Link2 size={17} aria-hidden="true" /> Copy verify link</button>
          )}
        </div>
      </div>

      <div className="lc-stage lc-print-target">
        <CourseCertificate certificate={certificate} />
      </div>

      <div className="lc-meta">
        <span>Certificate no. <strong>{certificate.certificateNumber}</strong></span>
        <span>{certificate.topicsCompleted} topics completed</span>
        {certificate.projectsApproved > 0 && <span>{certificate.projectsApproved} projects approved</span>}
        <span>Download PDF opens a printable page: choose “Save as PDF”, landscape, no margins.</span>
      </div>
      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  );
}
