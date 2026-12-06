import { useId } from "react";

import "../../styles/learning-certificate.css";

// The free-learning course certificate artwork (A4 landscape). Same look as the printable page
// the backend serves for downloads (src/community/student/socialHelpers.js certificateHtml):
// navy and gold, double border, corner ornaments, script name and a gold seal.
// It scales with its container and prints on its own page (see learning-certificate.css).

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function sealPoints() {
  const points = [];
  for (let i = 0; i < 48; i += 1) {
    const angle = (Math.PI * 2 * i) / 48;
    const radius = i % 2 ? 56 : 60;
    points.push(`${(60 + radius * Math.cos(angle)).toFixed(2)},${(60 + radius * Math.sin(angle)).toFixed(2)}`);
  }
  return points.join(" ");
}
const SEAL_POINTS = sealPoints();

function Seal({ year }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className="lc-seal" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-gold`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#f3dc9a" /><stop offset=".55" stopColor="#c89b3c" /><stop offset="1" stopColor="#8a6420" />
        </radialGradient>
        <path id={`${id}-ring`} d="M60,60 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
      </defs>
      <polygon points={SEAL_POINTS} fill={`url(#${id}-gold)`} />
      <circle cx="60" cy="60" r="47" fill="none" stroke="#fff6dc" strokeWidth="1.2" opacity=".85" />
      <circle cx="60" cy="60" r="29" fill="#0f1f3d" />
      <circle cx="60" cy="60" r="26" fill="none" stroke="#c89b3c" strokeWidth=".8" />
      <text fontFamily="Inter, Arial, sans-serif" fontSize="7.4" fontWeight="600" letterSpacing="2.2" fill="#4a3510">
        <textPath href={`#${id}-ring`} startOffset="2%">CODERISE ACADEMY • LEARNING • {year} •</textPath>
      </text>
      <text x="60" y="64" textAnchor="middle" fontFamily="'Cormorant Garamond', Georgia, serif" fontSize="19" fontWeight="600" fill="#e9cf86">CR</text>
      <text x="60" y="75" textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontSize="5" letterSpacing="1.5" fill="#e9cf86">VERIFIED</text>
    </svg>
  );
}

function Corner({ position }) {
  return (
    <svg className={`lc-corner lc-corner-${position}`} viewBox="0 0 90 90" aria-hidden="true">
      <path d="M4 86V4h82" fill="none" stroke="#c89b3c" strokeWidth="2" />
      <path d="M12 86V12h74" fill="none" stroke="#0f1f3d" strokeWidth="1" />
      <path d="M20 4c0 9 7 16 16 16M4 20c9 0 16 7 16 16" fill="none" stroke="#c89b3c" strokeWidth="1.2" />
      <rect x="16" y="16" width="8" height="8" transform="rotate(45 20 20)" fill="#c89b3c" />
    </svg>
  );
}

export default function CourseCertificate({ certificate }) {
  const issuedAt = new Date(certificate.issuedAt);
  const issued = Number.isNaN(issuedAt.getTime()) ? "" : dateFormat.format(issuedAt);
  const levels = certificate.levels ?? [];
  const longName = String(certificate.learnerName ?? "").length > 28;

  return (
    <div className="lc-frame">
      <article className="lc-certificate" aria-label={`Certificate of Completion: ${certificate.courseTitle}, awarded to ${certificate.learnerName}`}>
        <div className="lc-border-outer" /><div className="lc-border-gold" /><div className="lc-border-inner" />
        <Corner position="tl" /><Corner position="tr" /><Corner position="bl" /><Corner position="br" />
        <div className="lc-watermark" aria-hidden="true">CR</div>

        <div className="lc-content">
          <div className="lc-brand">
            <span className="lc-mark" aria-hidden="true">CR</span>
            <span>CodeRise Academy<small>Free Learning</small></span>
          </div>
          <h2 className="lc-heading">Certificate of Completion</h2>
          <div className="lc-rule" aria-hidden="true"><span /><i /><span /></div>

          <div className="lc-middle">
            <p className="lc-presented">This certificate is proudly presented to</p>
            <p className={`lc-name${longName ? " is-long" : ""}`}>{certificate.learnerName}</p>
            <p className="lc-lead">for successfully completing every level of the course</p>
            <p className="lc-title">{certificate.courseTitle}</p>
            {levels.length > 0 && <p className="lc-levels">Levels completed: {levels.join(" · ")}</p>}
          </div>

          <div className="lc-footer">
            <div className="lc-sign">
              <div className="lc-sign-value">{issued}</div>
              <div className="lc-sign-line" />
              <div className="lc-sign-label">Date of issue</div>
            </div>
            <Seal year={Number.isNaN(issuedAt.getTime()) ? "" : issuedAt.getUTCFullYear()} />
            <div className="lc-sign">
              <div className="lc-sign-value lc-script">CodeRise Academy</div>
              <div className="lc-sign-line" />
              <div className="lc-sign-label">Academy Director</div>
            </div>
          </div>
        </div>

        <div className="lc-serial">
          Certificate no. {certificate.certificateNumber}
          {certificate.verifyUrl ? <> · Verify at {certificate.verifyUrl}</> : null}
        </div>
      </article>
    </div>
  );
}
