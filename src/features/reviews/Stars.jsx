import { Star } from "lucide-react";

import "../../styles/reviews.css";

// Read-only stars, e.g. ★★★★☆ for 4.
export function Stars({ rating, size = 16 }) {
  const value = Math.round(Number(rating) || 0);
  return (
    <span className="rv-stars" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} aria-hidden="true" className={n <= value ? "is-on" : ""} />
      ))}
    </span>
  );
}

const WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

// Star picker: a radio group, so it works with the keyboard (arrow keys) and screen readers.
export function StarInput({ value, onChange, error }) {
  return (
    <fieldset className="rv-star-input">
      <legend>Your rating <span aria-hidden="true">*</span></legend>
      <div className="rv-star-row">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={n <= value ? "is-on" : ""}>
            <input type="radio" name="review-rating" value={n} checked={value === n} onChange={() => onChange(n)} />
            <Star size={30} aria-hidden="true" />
            <span className="sr-only">{n} {n === 1 ? "star" : "stars"} ({WORDS[n]})</span>
          </label>
        ))}
        <span className="rv-star-word" aria-hidden="true">{WORDS[value] ?? ""}</span>
      </div>
      {error && <p className="field-error">{error}</p>}
    </fieldset>
  );
}
