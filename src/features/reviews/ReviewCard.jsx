import { MessageSquareQuote } from "lucide-react";

import { Stars } from "./Stars";

const initials = (name) => String(name ?? "").split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("") || "CR";

// One review: stars, the student's words, and who wrote it.
export default function ReviewCard({ review, as: Tag = "figure" }) {
  return (
    <Tag className="rv-card">
      <Stars rating={review.rating} />
      <blockquote><p>{review.text}</p></blockquote>
      <figcaption>
        {review.avatarUrl ? <img src={review.avatarUrl} alt="" className="rv-avatar" loading="lazy" /> : <span className="rv-avatar" aria-hidden="true">{initials(review.name)}</span>}
        <span className="rv-who">
          <strong>{review.name}</strong>
          {review.role && <small>{review.role}</small>}
        </span>
        <MessageSquareQuote className="rv-card-mark" size={22} aria-hidden="true" />
      </figcaption>
    </Tag>
  );
}
