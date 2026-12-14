import { useId } from "react";

// The CodeRise Academy logo mark: an open book (learning) with </> on the page (code) and a
// rising chevron above it (rise). Same drawing as public/favicon.svg and the files in the
// "CodeRise Logo" folder. `simple` drops the small page details for very small sizes.
export default function BrandMark({ size = 40, simple = false, className = "", title }) {
  const gradient = `crb-${useId().replace(/:/g, "")}`;
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={`shrink-0 ${className}`.trim()}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : "true"}
      focusable="false"
    >
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2563eb" />
          <stop offset="1" stopColor="#172554" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${gradient})`} />
      <path d="M31,48 C25,44 18,43.5 11,45.5 V24.5 C18,22.5 25,23 31,27.5 Z" fill="#fff" />
      <path d="M33,48 C39,44 46,43.5 53,45.5 V24.5 C46,22.5 39,23 33,27.5 Z" fill="#fff" />
      {!simple && (
        <g fill="none" stroke="#2563eb" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <line x1="15.5" y1="31" x2="26.5" y2="32.6" />
          <line x1="15.5" y1="37" x2="23" y2="37.9" />
          <polyline points="39,31 36,34.8 39,38.6" />
          <polyline points="47,31 50,34.8 47,38.6" />
          <line x1="44.2" y1="30.2" x2="41.8" y2="39.4" />
        </g>
      )}
      <polyline points="23,19 32,10.5 41,19" fill="none" stroke="#facc15" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
