import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BadgeCheck, ShieldAlert } from "lucide-react";

import Loader from "../../components/common/Loader";
import { verifyCertificate } from "../../features/free-learning/certificateService";
import "../../styles/learning-certificate.css";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// Public page: /verify-certificate/:number (the link printed on every course certificate).
export default function VerifyCertificate() {
  const { number } = useParams();
  const [state, setState] = useState({ number: null, certificate: null, error: "" });

  useEffect(() => {
    let active = true;
    verifyCertificate(number)
      .then((result) => { if (active) setState({ number, certificate: result?.valid ? result.certificate : null, error: "" }); })
      .catch((error) => { if (active) setState({ number, certificate: null, error: error.status === 404 ? "" : error.message || "Verification is unavailable right now." }); });
    return () => { active = false; };
  }, [number]);

  if (state.number !== number) return <div className="page-container"><Loader label="Checking this certificate…" /></div>;
  const { certificate, error } = state;

  return (
    <div className="page-container">
      <section className="ui-card lc-verify">
        <span className="eyebrow">CERTIFICATE VERIFICATION</span>
        {certificate ? (
          <>
            <h1><span className="lc-verify-badge is-valid"><BadgeCheck size={20} aria-hidden="true" /> Valid certificate</span></h1>
            <p>This certificate was issued by CodeRise Academy.</p>
            <dl>
              <dt>Awarded to</dt><dd>{certificate.learnerName}</dd>
              <dt>Course</dt><dd>{certificate.courseTitle}</dd>
              {certificate.levels?.length > 0 && <><dt>Levels completed</dt><dd>{certificate.levels.join(" · ")}</dd></>}
              <dt>Issued on</dt><dd>{dateFormat.format(new Date(certificate.issuedAt))}</dd>
              <dt>Certificate no.</dt><dd>{certificate.certificateNumber}</dd>
            </dl>
          </>
        ) : (
          <>
            <h1><span className="lc-verify-badge is-invalid"><ShieldAlert size={20} aria-hidden="true" /> {error ? "Could not verify" : "Not found"}</span></h1>
            <p>{error || `No valid CodeRise Academy certificate has the number “${number}”. Check the number printed at the bottom of the certificate.`}</p>
          </>
        )}
        <p><Link to="/free-learning">Explore free learning at CodeRise Academy</Link></p>
      </section>
    </div>
  );
}
