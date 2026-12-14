import { useEffect, useState } from "react";

import ReviewCard from "./ReviewCard";
import { getPublicReviews } from "./reviewService";
import { samplePublicReviews } from "./sampleReviews";
import { Stars } from "./Stars";
import "../../styles/reviews.css";

const SHOWN = 6;

// Home page "What our students say": approved reviews only (featured first). The section is
// left out completely until there is at least one approved review, so nothing fake is shown.
export default function HomeReviews() {
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    getPublicReviews()
      .then((result) => { if (active) setData(result); })
      .catch((error) => {
        // Local development before the backend is deployed: clearly marked samples.
        if (active && import.meta.env.DEV && error.status === 404) setData(samplePublicReviews());
      });
    return () => { active = false; };
  }, []);

  const reviews = data?.reviews?.slice(0, SHOWN) ?? [];
  if (!reviews.length) return null;
  const { count, average } = data.summary ?? {};

  return (
    <section className="rv-home section-padding" aria-labelledby="rv-home-title">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">STUDENT REVIEWS</span>
          <h2 id="rv-home-title">What our students say</h2>
          {data.sample && <p className="rv-sample-note">Sample reviews (local preview only)</p>}
          {count >= 3 && average && (
            <p className="rv-home-summary">
              <Stars rating={average} size={18} />
              <span><strong>{average.toFixed(1)}</strong> out of 5 from {count} student {count === 1 ? "review" : "reviews"}</span>
            </p>
          )}
        </div>
        <ul className="rv-home-grid cr-stagger">
          {reviews.map((review) => (
            <li key={review.id}><ReviewCard review={review} /></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
