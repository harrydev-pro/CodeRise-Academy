import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Eye, EyeOff, Plus, Star, Trash2 } from "lucide-react";

import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/feedback/ErrorMessage";
import { CheckboxField, Notice, PageHeader, SelectField, StatusBadge, Tabs, TextArea, TextField } from "../../components/ui";
import { POSTER_SIZES, posterBlob, slugForFile } from "../../features/community/admin/manage/posterCanvas";
import ReviewCard from "../../features/reviews/ReviewCard";
import {
  addAdminReview, deleteAdminReview, getAdminReviews, REVIEW_TEXT, updateAdminReview,
} from "../../features/reviews/reviewService";
import { sampleAdminReviews } from "../../features/reviews/sampleReviews";
import "../../styles/reviews.css";

const STATUS_LABEL = { pending: "Pending", approved: "Approved", hidden: "Hidden" };
const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const POST_SIZES = POSTER_SIZES.filter((size) => size.value === "portrait" || size.value === "story");
const initials = (name) => String(name ?? "").split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("") || "CR";

// The reviewer's photo for the post, or null (the post then shows their initials). Loaded with CORS so
// the canvas can still be saved; a photo that cannot load that way, or takes too long, is skipped.
function loadPhoto(url) {
  if (!url) return Promise.resolve(null);
  return new Promise((resolve) => {
    const image = new Image();
    const timer = window.setTimeout(() => resolve(null), 8000);
    image.crossOrigin = "anonymous";
    image.onload = () => { window.clearTimeout(timer); resolve(image.naturalWidth ? image : null); };
    image.onerror = () => { window.clearTimeout(timer); resolve(null); };
    image.src = url;
  });
}

// Admin: read student reviews, approve or hide them, feature the best on the home page, add
// reviews students sent by WhatsApp or email, and download a social media post for a review.
export default function AdminReviews() {
  const [status, setStatus] = useState("pending");
  const [state, setState] = useState({ loading: true, error: "", reviews: [], counts: {}, sample: false });
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState({ tone: "info", text: "" });
  const [adding, setAdding] = useState(false);
  // Only the newest load may update the list, so the last tab clicked wins.
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    const isStale = () => id !== requestId.current;
    setState((current) => ({ ...current, loading: true, error: "" }));
    try {
      const result = await getAdminReviews(status);
      if (isStale()) return;
      setState({ loading: false, error: "", reviews: result.reviews, counts: result.counts, sample: false });
    } catch (error) {
      if (isStale()) return;
      // Before the backend is deployed, local development shows sample reviews.
      if (import.meta.env.DEV && error.status === 404) {
        const all = sampleAdminReviews();
        const counts = Object.fromEntries(Object.keys(STATUS_LABEL).map((name) => [name, all.filter((r) => r.status === name).length]));
        setState({ loading: false, error: "", reviews: status === "all" ? all : all.filter((r) => r.status === status), counts, sample: true });
        return;
      }
      setState((current) => ({ ...current, loading: false, error: error.message || "Reviews could not be loaded." }));
    }
  }, [status]);

  useEffect(() => { load(); }, [load]);

  async function change(review, changes, done) {
    if (state.sample) { setMessage({ tone: "info", text: "Sample mode: changes are saved once the reviews API is live." }); return; }
    setBusy(review.id);
    setMessage({ tone: "info", text: "" });
    try {
      if (changes === "delete") await deleteAdminReview(review.id);
      else await updateAdminReview(review.id, changes);
      setMessage({ tone: "info", text: done });
      await load();
    } catch (error) {
      setMessage({ tone: "error", text: error.message || "The review could not be changed." });
    } finally {
      setBusy("");
    }
  }

  async function downloadPost(review, size) {
    try {
      const blob = await posterBlob({
        person: { image: await loadPhoto(review.avatarUrl), initials: initials(review.name) },
        theme: "night",
        eyebrow: "Student review",
        stars: review.rating,
        quote: true,
        headline: review.text,
        subtext: review.name,
        detail: review.role,
        footer: "Start learning free · code-rise-academy.vercel.app",
      }, size);
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `review-${slugForFile(review.name)}-${size.value}.png`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } catch (error) {
      setMessage({ tone: "error", text: error.message || "The post could not be created." });
    }
  }

  const tabs = [
    ...Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label, count: state.counts[value] ?? 0 })),
    { value: "all", label: "All" },
  ];

  return (
    <section className="admin-page admin-core rv-admin">
      <PageHeader
        eyebrow="STUDENT VOICE"
        title="Reviews"
        description="Approve student reviews before they show on the website. Featured reviews show first on the home page. You can't change a student's words, only approve or hide them."
        actions={<button type="button" className="btn btn-primary" onClick={() => setAdding((open) => !open)}><Plus size={17} aria-hidden="true" /> Add a review</button>}
      />
      {state.sample && <Notice>Sample reviews: the reviews API is not live on this server yet.</Notice>}
      {adding && <AddReviewForm onClose={() => setAdding(false)} onAdded={() => { setAdding(false); setMessage({ tone: "info", text: "Review added and approved." }); if (status === "approved") load(); else setStatus("approved"); }} sample={state.sample} />}
      <Tabs tabs={tabs} value={status} onChange={setStatus} label="Review status" />
      <Notice tone={message.tone}>{message.text}</Notice>
      {state.loading ? <Loader label="Loading reviews…" /> : state.error ? <ErrorMessage message={state.error} onRetry={load} /> : state.reviews.length === 0 ? (
        <p className="rv-empty">{status === "pending" ? "No reviews waiting. New student reviews appear here." : "No reviews here."}</p>
      ) : (
        <ul className="rv-admin-list">
          {state.reviews.map((review) => (
            <li key={review.id} className="ui-card rv-admin-item">
              <div className="rv-admin-meta">
                <StatusBadge status={STATUS_LABEL[review.status] ?? review.status} />
                {review.featured && <span className="rv-featured"><Star size={13} aria-hidden="true" /> Featured</span>}
                <span>{review.source === "admin" ? "Added by an admin" : review.username ? `@${review.username}` : "Student"}</span>
                <span>{dateFormat.format(new Date(review.updatedAt ?? review.createdAt))}</span>
              </div>
              <ReviewCard review={review} />
              <div className="rv-actions">
                {review.status !== "approved" && (
                  <button type="button" className="btn btn-primary btn-sm" disabled={busy === review.id} onClick={() => change(review, { status: "approved" }, "Review approved. It now shows on the website.")}>
                    <Eye size={15} aria-hidden="true" /> Approve
                  </button>
                )}
                {review.status === "approved" && (
                  <button type="button" className="btn btn-outline btn-sm" disabled={busy === review.id} onClick={() => change(review, { featured: !review.featured }, review.featured ? "No longer featured." : "Featured on the home page.")}>
                    <Star size={15} aria-hidden="true" /> {review.featured ? "Unfeature" : "Feature"}
                  </button>
                )}
                {review.status !== "hidden" && (
                  <button type="button" className="btn btn-outline btn-sm" disabled={busy === review.id} onClick={() => change(review, { status: "hidden" }, "Review hidden from the website.")}>
                    <EyeOff size={15} aria-hidden="true" /> Hide
                  </button>
                )}
                {review.status === "approved" && POST_SIZES.map((size) => (
                  <button key={size.value} type="button" className="btn btn-outline btn-sm" onClick={() => downloadPost(review, size)} aria-label={`Download a ${size.value === "story" ? "Story" : "feed"} post of the review from ${review.name}`}>
                    <Download size={15} aria-hidden="true" /> {size.value === "story" ? "Story post" : "Feed post"}
                  </button>
                ))}
                <DeleteButton disabled={busy === review.id} onConfirm={() => change(review, "delete", "Review deleted.")} name={review.name} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function DeleteButton({ onConfirm, disabled, name }) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <button type="button" className="btn btn-outline btn-sm rv-delete" disabled={disabled} onClick={() => setConfirming(true)} aria-label={`Delete the review from ${name}`}>
        <Trash2 size={15} aria-hidden="true" /> Delete
      </button>
    );
  }
  return (
    <span className="rv-confirm">
      <span>Delete for good?</span>
      <button type="button" className="btn rv-danger btn-sm" disabled={disabled} onClick={() => { setConfirming(false); onConfirm(); }}>Yes, delete</button>
      <button type="button" className="btn btn-outline btn-sm" onClick={() => setConfirming(false)}>Cancel</button>
    </span>
  );
}

function AddReviewForm({ onClose, onAdded, sample }) {
  const [form, setForm] = useState({ displayName: "", role: "", rating: "5", text: "", consent: false });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const set = (key) => (value) => setForm((current) => ({ ...current, [key]: value }));

  async function submit(event) {
    event.preventDefault();
    const found = {};
    if (form.displayName.trim().length < 2) found.displayName = "Enter the name to show, for example “Ama K.”.";
    const length = form.text.trim().length;
    if (length < REVIEW_TEXT.min || length > REVIEW_TEXT.max) found.text = `Between ${REVIEW_TEXT.min} and ${REVIEW_TEXT.max} characters.`;
    if (!form.consent) found.consent = "You need the student's OK first.";
    setErrors(found);
    if (Object.keys(found).length) return;
    if (sample) { setFormError("Sample mode: reviews can be added once the reviews API is live."); return; }
    setSaving(true);
    setFormError("");
    try {
      await addAdminReview({ displayName: form.displayName.trim(), role: form.role.trim(), rating: Number(form.rating), text: form.text.trim(), consent: true });
      onAdded();
    } catch (error) {
      setErrors(Object.fromEntries((error.data?.errors ?? []).map((item) => [item.field, item.message])));
      setFormError(error.message || "The review could not be added.");
      setSaving(false);
    }
  }

  return (
    <form className="ui-card rv-add" onSubmit={submit} noValidate aria-labelledby="rv-add-title">
      <h2 id="rv-add-title">Add a review a student sent you</h2>
      <p className="ui-hint">For reviews sent by WhatsApp or email. Copy their words exactly; fixing a small typo is fine. It is approved straight away.</p>
      <div className="rv-add-grid">
        <TextField label="Name to show" required value={form.displayName} onChange={set("displayName")} error={errors.displayName} maxLength={80} placeholder="Ama K." />
        <TextField label="What they study" value={form.role} onChange={set("role")} maxLength={80} placeholder="Data Analysis student" />
        <SelectField label="Rating" value={form.rating} onChange={set("rating")} options={[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} star${n === 1 ? "" : "s"}` }))} />
      </div>
      <TextArea label="Their review" required rows={4} value={form.text} onChange={set("text")} error={errors.text} hint={`${form.text.trim().length}/${REVIEW_TEXT.max} characters`} />
      <CheckboxField label="The student agreed to have their name and words shown on the website and social media." checked={form.consent} onChange={set("consent")} />
      {errors.consent && <p className="field-error">{errors.consent}</p>}
      <Notice tone="error">{formError}</Notice>
      <div className="rv-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Adding…" : "Add review"}</button>
        <button type="button" className="btn btn-outline" onClick={onClose} disabled={saving}>Cancel</button>
      </div>
    </form>
  );
}
