import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BadgeCheck, Search, ShieldAlert } from "lucide-react";

import Loader from "../../components/common/Loader";
import { verifyCertificate } from "../../features/free-learning/certificateService";
import "../../styles/learning-certificate.css";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// Public page: /verify-certificate (type a number) and /verify-certificate/:number (the link
// printed on every course and Community certificate).
export default function VerifyCertificate() {
  const { number } = useParams();
  const [state, setState] = useState({ number: null, certificate: null, error: "" });

  useEffect(() => {
    if (!number) return undefined;
    let active = true;
    verifyCertificate(number)
      .then((result) => { if (active) setState({ number, certificate: result?.valid ? result.certificate : null, error: "" }); })
      .catch((error) => { if (active) setState({ number, certificate: null, error: error.status === 404 ? "" : error.message || "Checking is unavailable right now. Please try again later." }); });
    return () => { active = false; };
  }, [number]);

  if (!number) {
    return (
      <div className="page-container">
        <section className="ui-card lc-verify">
          <span className="eyebrow">CERTIFICATE CHECK</span>
          <h1>Check a CodeRise certificate</h1>
          <p>Enter the certificate number printed at the bottom of the certificate to confirm it is genuine.</p>
          <NumberForm />
        </section>
      </div>
    );
  }

  if (state.number !== number) return <div className="page-container"><Loader label="Checking this certificate…" /></div>;
  const { certificate, error } = state;

  return (
    <div className="page-container">
      <section className="ui-card lc-verify">
        <span className="eyebrow">CERTIFICATE CHECK</span>
        {certificate ? (
          <>
            <h1><span className="lc-verify-badge is-valid"><BadgeCheck size={20} aria-hidden="true" /> Valid certificate</span></h1>
            <p>This {certificate.heading ? certificate.heading.toLowerCase() : "certificate"} was issued by CodeRise Academy.</p>
            <dl>
              <dt>Awarded to</dt><dd>{certificate.learnerName}</dd>
              {certificate.type === "community" ? (
                <>
                  <dt>Awarded</dt><dd>{certificate.achievement}</dd>
                  <dt>Project / event</dt><dd>{certificate.title}</dd>
                  {certificate.detail && <><dt>Result</dt><dd>{certificate.detail}</dd></>}
                </>
              ) : (
                <>
                  <dt>Course</dt><dd>{certificate.courseTitle}</dd>
                  {certificate.levels?.length > 0 && <><dt>Levels completed</dt><dd>{certificate.levels.join(" · ")}</dd></>}
                </>
              )}
              <dt>Issued on</dt><dd>{dateFormat.format(new Date(certificate.issuedAt))}</dd>
              <dt>Certificate no.</dt><dd>{certificate.certificateNumber}</dd>
            </dl>
          </>
        ) : (
          <>
            <h1><span className="lc-verify-badge is-invalid"><ShieldAlert size={20} aria-hidden="true" /> {error ? "Could not check" : "Not found"}</span></h1>
            <p>{error || `No valid CodeRise Academy certificate has the number “${number}”. Check the number printed at the bottom of the certificate.`}</p>
          </>
        )}
        <NumberForm label="Check another certificate" />
        <p><Link to="/">Visit CodeRise Academy</Link></p>
      </section>
    </div>
  );
}

function NumberForm({ label = "Certificate number" }) {
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    const cleaned = value.trim().toUpperCase().replace(/\s+/g, "");
    if (!/^(CR-CERT|CRA-FL)-\d{4}-[A-Z0-9]{8}$/.test(cleaned)) {
      setError("Enter the full number, for example CR-CERT-2026-1A2B3C4D or CRA-FL-2026-7K3Q9M2X.");
      return;
    }
    setError("");
    setValue("");
    navigate(`/verify-certificate/${encodeURIComponent(cleaned)}`);
  }

  return (
    <form className="lc-verify-form" onSubmit={submit} noValidate>
      <label htmlFor="verify-number">{label}</label>
      <div className="lc-verify-row">
        <input
          id="verify-number"
          className="ui-input"
          autoComplete="off"
          spellCheck={false}
          placeholder="CR-CERT-2026-…"
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "verify-number-error" : undefined}
          onChange={(event) => setValue(event.target.value)}
        />
        <button type="submit" className="btn btn-primary"><Search size={17} aria-hidden="true" /> Check</button>
      </div>
      {error && <p id="verify-number-error" className="field-error">{error}</p>}
    </form>
  );
}
