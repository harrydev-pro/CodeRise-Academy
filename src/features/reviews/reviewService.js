import { requestData } from "../../services/api/dataClient";

// Student reviews and testimonials (backend: src/reviews/reviewRoutes.js, adminReviewRoutes.js).
//   review: { id, name, role, avatarUrl, rating (1–5), text, featured, createdAt }
//   mine adds { status: "pending" | "approved" | "hidden", updatedAt }

export const REVIEW_TEXT = { min: 20, max: 400 };

// Public. -> { reviews, summary: { count, average } }
export const getPublicReviews = () => requestData("/reviews");

// Student. -> { review | null, defaults: { fullName, initialName, role, avatarUrl } }
export const getMyReview = () => requestData("/reviews/mine");

// body: { rating, text, role, nameStyle: "full" | "initial", showPhoto, consent: true } -> review
export const saveMyReview = (body) => requestData("/reviews/mine", "review", { method: "PUT", body: JSON.stringify(body) });

export const deleteMyReview = () => requestData("/reviews/mine", null, { method: "DELETE" });

// Admin. -> { reviews: [review + { status, source, username }], counts: { pending, approved, hidden } }
export const getAdminReviews = (status) => requestData(`/admin/reviews?status=${encodeURIComponent(status)}`);

// A review a student sent by WhatsApp or email. body: { displayName, role, rating, text, consent: true }
export const addAdminReview = (body) => requestData("/admin/reviews", "review", { method: "POST", body: JSON.stringify(body) });

// changes: { status?, featured? }
export const updateAdminReview = (id, changes) => requestData(`/admin/reviews/${encodeURIComponent(id)}`, "review", { method: "PUT", body: JSON.stringify(changes) });

export const deleteAdminReview = (id) => requestData(`/admin/reviews/${encodeURIComponent(id)}`, null, { method: "DELETE" });
