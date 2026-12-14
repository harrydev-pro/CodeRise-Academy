import { useEffect, useState } from "react";

import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/feedback/ErrorMessage";
import { CheckboxField, Notice, PageHeader, SelectField, StatusBadge, TextArea, TextField } from "../../components/ui";
import { deleteMyReview, getMyReview, REVIEW_TEXT, saveMyReview } from "../../features/reviews/reviewService";
import ReviewCard from "../../features/reviews/ReviewCard";
import { StarInput } from "../../features/reviews/Stars";

const STATUS_TEXT = {
  pending: "Waiting for approval. The CodeRise team reads every review before it is shown on the website.",
  approved: "Live on the CodeRise website. Thank you!",
  hidden: "Not shown on the website. You can edit it and send it again.",
};
const STATUS_LABEL = { pending: "Pending", approved: "Approved", hidden: "Not shown" };

// Students rate CodeRise and write a short review. Admins approve it before it is public.
export default function MyReview() {
  const [state, setState] = useState({ loading: true, error: "", review: null, defaults: null });
  const [editing, setEditing] = useState(false);

  async function load() {
    setState((current) => ({ ...current, loading: true, error: "" }));
    try {
      const result = await getMyReview();
      setState({ loading: false, error: "", review: result.review, defaults: result.defaults });
    } catch (error) {
      // Local development before the backend is deployed: an empty form to try out.
      if (import.meta.env.DEV && error.status === 404) {
        setState({ loading: false, error: "", review: null, defaults: { fullName: "Sample Student", initialName: "Sample S.", role: "", avatarUrl: null } });
        return;
      }
      setState((current) => ({ ...current, loading: false, error: error.message || "Your review could not be loaded." }));
    }
  }

  useEffect(() => { load(); }, []);

  if (state.loading) return <div className="student-page"><Loader label="Loading your review…" /></div>;
  if (state.error) return <div className="student-page"><ErrorMessage message={state.error} onRetry={load} /></div>;

  const { review, defaults } = state;
  const showForm = !review || editing;

  return (
    <div className="student-page rv-page">
      <PageHeader
        eyebrow="YOUR FEEDBACK"
        title="Rate CodeRise"
        description="Tell other learners what CodeRise has been like for you. Approved reviews appear on the CodeRise website and may be shared on our social media."
      />
      {showForm ? (
        <ReviewForm
          review={review}
          defaults={defaults}
          onCancel={review ? () => setEditing(false) : null}
          onSaved={(saved) => { setState((current) => ({ ...current, review: saved })); setEditing(false); }}
        />
      ) : (
        <ReviewSummary
          review={review}
          onEdit={() => setEditing(true)}
          onDeleted={() => setState((current) => ({ ...current, review: null }))}
        />
      )}
    </div>
  );
}

function ReviewSummary({ review, onEdit, onDeleted }) {
  const [deleting, setDeleting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setDeleting(true);
    setError("");
    try {
      await deleteMyReview();
      onDeleted();
    } catch (deleteError) {
      setError(deleteError.message || "Your review could not be removed.");
      setDeleting(false);
    }
  }

  return (
    <section className="ui-card rv-mine" aria-labelledby="rv-mine-title">
      <div className="rv-mine-head">
        <h2 id="rv-mine-title">Your review</h2>
        <StatusBadge status={STATUS_LABEL[review.status] ?? review.status} />
      </div>
      <p className="rv-mine-status">{STATUS_TEXT[review.status]}</p>
      <ReviewCard review={review} />
      <Notice tone="error">{error}</Notice>
      <div className="rv-actions">
        <button type="button" className="btn btn-primary" onClick={onEdit}>Edit review</button>
        {confirming ? (
          <>
            <span className="rv-confirm-text">Remove your review from CodeRise?</span>
            <button type="button" className="btn rv-danger" onClick={remove} disabled={deleting}>{deleting ? "Removing…" : "Yes, remove"}</button>
            <button type="button" className="btn btn-outline" onClick={() => setConfirming(false)} disabled={deleting}>Keep it</button>
          </>
        ) : (
          <button type="button" className="btn btn-outline" onClick={() => setConfirming(true)}>Remove</button>
        )}
      </div>
    </section>
  );
}

function ReviewForm({ review, defaults, onCancel, onSaved }) {
  const [form, setForm] = useState(() => ({
    rating: review?.rating ?? 0,
    text: review?.text ?? "",
    role: review?.role ?? defaults?.role ?? "",
    nameStyle: review && review.name !== defaults?.fullName && review.name === defaults?.initialName ? "initial" : "full",
    showPhoto: review ? Boolean(review.avatarUrl) : true,
    consent: false,
  }));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const set = (key) => (value) => setForm((current) => ({ ...current, [key]: value }));
  const length = form.text.trim().length;

  async function submit(event) {
    event.preventDefault();
    const found = {};
    if (!form.rating) found.rating = "Choose from 1 to 5 stars.";
    if (length < REVIEW_TEXT.min) found.text = `Write at least ${REVIEW_TEXT.min} characters.`;
    if (length > REVIEW_TEXT.max) found.text = `Keep it under ${REVIEW_TEXT.max} characters.`;
    if (!form.consent) found.consent = "Tick the box to let CodeRise show your review.";
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    setFormError("");
    try {
      onSaved(await saveMyReview({ ...form, text: form.text.trim(), role: form.role.trim() }));
    } catch (saveError) {
      const fieldErrors = Object.fromEntries((saveError.data?.errors ?? []).map((item) => [item.field, item.message]));
      setErrors(fieldErrors);
      setFormError(saveError.message || "Your review could not be sent.");
      setSaving(false);
    }
  }

  const preview = {
    name: form.nameStyle === "initial" ? defaults?.initialName : defaults?.fullName,
    role: form.role.trim(),
    avatarUrl: form.showPhoto ? defaults?.avatarUrl : null,
    rating: form.rating,
    text: form.text.trim() || "Your words will appear here.",
  };

  return (
    <form className="rv-form-layout" onSubmit={submit} noValidate>
      <section className="ui-card rv-form" aria-labelledby="rv-form-title">
        <h2 id="rv-form-title">{review ? "Edit your review" : "Write a review"}</h2>
        {review?.status === "approved" && <Notice>Your edited review goes back to the CodeRise team for approval before it shows again.</Notice>}
        <StarInput value={form.rating} onChange={set("rating")} error={errors.rating} />
        <TextArea
          label="Your review"
          required
          rows={5}
          maxLength={REVIEW_TEXT.max + 50}
          value={form.text}
          onChange={set("text")}
          error={errors.text}
          hint={`${length}/${REVIEW_TEXT.max} characters. For example: what could you do before, what can you do now, and what did you enjoy most?`}
        />
        <TextField label="What you study (optional)" value={form.role} onChange={set("role")} maxLength={80} error={errors.role} placeholder="Frontend Development student" />
        <SelectField
          label="Show my name as"
          value={form.nameStyle}
          onChange={set("nameStyle")}
          options={[
            { value: "full", label: defaults?.fullName || "My full name" },
            { value: "initial", label: defaults?.initialName || "First name and initial" },
          ]}
        />
        {defaults?.avatarUrl && <CheckboxField label="Show my profile photo" checked={form.showPhoto} onChange={set("showPhoto")} />}
        <CheckboxField
          label="I agree that CodeRise can show my review, name and rating on its website and social media."
          checked={form.consent}
          onChange={set("consent")}
        />
        {errors.consent && <p className="field-error">{errors.consent}</p>}
        <Notice tone="error">{formError}</Notice>
        <div className="rv-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Sending…" : review ? "Send edited review" : "Send review"}</button>
          {onCancel && <button type="button" className="btn btn-outline" onClick={onCancel} disabled={saving}>Cancel</button>}
        </div>
      </section>
      <aside className="rv-preview" aria-label="Preview">
        <p className="rv-preview-label">Preview</p>
        <ReviewCard review={preview} />
      </aside>
    </form>
  );
}
