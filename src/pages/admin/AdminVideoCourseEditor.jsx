import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowDown, ArrowLeft, ArrowUp, Plus, Upload, X } from "lucide-react";

import Button from "../../components/common/Button";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/feedback/ErrorMessage";
import { CheckboxField, ImageField, ListField, Notice, PageHeader, StatusBadge, TableWrap, Tabs, TextArea, TextField } from "../../components/ui";
import { useApiResource } from "../../hooks/useApiResource";
import { api } from "../../services/api/api";
import { formatDate } from "../../utils/formatDate";
import { formatDuration } from "../../utils/formatDuration";
import { videoSource } from "../../utils/videoSource";
import { VIDEO_ACCEPT, uploadLessonVideo } from "../../features/video-courses/videoUpload";

const parseDuration = (text) => {
  const value = String(text || "").trim();
  if (!value) return null;
  const parts = value.split(":").map((part) => Number(part));
  if (parts.some((part) => !Number.isInteger(part) || part < 0)) return undefined;
  return parts.reduce((total, part) => total * 60 + part, 0);
};

function CourseForm({ course, onSaved, setNotice }) {
  const [form, setForm] = useState({
    title: course.title, description: course.description, overview: course.overview, category: course.category, level: course.level,
    duration: course.duration, price: course.price, thumbnail: course.thumbnail, instructorName: course.instructorName,
    instructorBio: course.instructorBio, learningObjectives: course.learningObjectives || [], isDemo: course.isDemo,
    published: course.published, archived: course.archived,
  });
  const [saving, setSaving] = useState(false);
  const set = (key) => (value) => setForm((current) => ({ ...current, [key]: value }));
  async function save(event) {
    event.preventDefault();
    const price = Number(form.price);
    if (!Number.isInteger(price) || price < 0) return setNotice({ tone: "error", text: "Enter the price in naira (₦) as a whole number (0 for free)." });
    setSaving(true);
    try {
      await api.patch(`/admin/video-courses/${encodeURIComponent(course.id)}`, { ...form, price });
      setNotice({ tone: "info", text: "Course saved." });
      onSaved();
    } catch (error) {
      setNotice({ tone: "error", text: error.message });
    } finally {
      setSaving(false);
    }
  }
  return (
    <form className="ui-form" onSubmit={save} noValidate>
      <div className="ui-card ui-form">
        <TextField label="Title" value={form.title} onChange={set("title")} required />
        <TextArea label="Short description" rows={2} value={form.description} onChange={set("description")} />
        <TextArea label="Course overview" rows={4} value={form.overview} onChange={set("overview")} />
        <div className="ui-form-grid">
          <TextField label="Category" value={form.category} onChange={set("category")} placeholder="Frontend Development" />
          <TextField label="Level" value={form.level} onChange={set("level")} />
          <TextField label="Duration label" value={form.duration} onChange={set("duration")} hint="Optional; otherwise the lesson lengths are added up." />
          <TextField label="Price (₦, 0 = free)" type="number" inputMode="numeric" min="0" value={form.price} onChange={set("price")} />
        </div>
        <ListField label="Learning objectives" value={form.learningObjectives} onChange={set("learningObjectives")} />
        <div className="ui-form-grid">
          <TextField label="Instructor name" value={form.instructorName} onChange={set("instructorName")} />
          <TextArea label="Instructor bio" rows={2} value={form.instructorBio} onChange={set("instructorBio")} />
        </div>
        <ImageField label="Thumbnail" value={form.thumbnail} onChange={set("thumbnail")} />
        <CheckboxField label="Demo content" hint="Shows a clear “Demo content” label to students." checked={form.isDemo} onChange={set("isDemo")} />
        <CheckboxField label="Published" checked={form.published} onChange={set("published")} />
        {course.archived && <CheckboxField label="Archived" hint="Untick to restore." checked={form.archived} onChange={set("archived")} />}
        <div className="ui-form-actions"><Button type="submit" loading={saving}>Save course</Button></div>
      </div>
    </form>
  );
}

// Where a lesson's video comes from: upload a file (stored on Cloudinary) or paste a link.
function VideoField({ value, onChange, onDuration, onBusy }) {
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");
  const controller = useRef(null);
  const source = videoSource(value);
  const busy = progress !== null;

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.size) return setError("That file is empty.");
    setError("");
    setProgress(0);
    onBusy(true);
    controller.current = new AbortController();
    try {
      const uploaded = await uploadLessonVideo(file, { onProgress: setProgress, signal: controller.current.signal });
      onChange(uploaded.url);
      if (uploaded.durationSeconds) onDuration(uploaded.durationSeconds);
    } catch (uploadError) {
      if (!uploadError.cancelled) setError(uploadError.message || "The video could not be uploaded.");
    } finally {
      controller.current = null;
      setProgress(null);
      onBusy(false);
    }
  }

  return (
    <div className="ui-video-field">
      <TextField label="Lesson video" type="url" value={value} onChange={onChange} disabled={busy} error={error}
        placeholder="https://www.youtube.com/watch?v=… or https://…/video.mp4"
        hint="Upload a video file (MP4, MOV, WebM), or paste a YouTube (unlisted is fine), Vimeo or .mp4 link. Leave empty until the video is ready." />
      <div className="ui-image-row">
        {!busy && (
          <label className="btn btn-outline btn-sm">
            <Upload size={16} aria-hidden="true" /> {value ? "Replace with a file" : "Upload video"}
            <input type="file" accept={VIDEO_ACCEPT} className="sr-only" onChange={handleFile} />
          </label>
        )}
        {busy && (
          <>
            <div className="ui-video-progress" role="progressbar" aria-label="Video upload" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
              <div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
              <span>Uploading… {progress}% — keep this page open</span>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => controller.current?.abort()}><X size={16} aria-hidden="true" /> Cancel</button>
          </>
        )}
        {value && !busy && <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange("")}>Remove video</button>}
      </div>
      {value && !busy && (
        source.kind === "file" ? <video className="ui-video-preview" src={source.src} controls preload="metadata" playsInline />
          : source.kind === "embed" ? <iframe className="ui-video-preview" src={source.src} title="Lesson video preview" allow="encrypted-media; picture-in-picture" allowFullScreen />
            : <p className="muted-text">This link cannot be previewed here; students will get a button that opens it.</p>
      )}
    </div>
  );
}

function LessonForm({ lesson, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: lesson?.title || "", description: lesson?.description || "", videoUrl: lesson?.videoUrl || "",
    duration: lesson?.durationSeconds ? formatDuration(lesson.durationSeconds) : "", notes: lesson?.notes || "",
    isPreview: lesson?.isPreview ?? false, published: lesson?.published ?? true,
  });
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const set = (key) => (value) => setForm((current) => ({ ...current, [key]: value }));
  return (
    <form className="ui-form question-form" onSubmit={(event) => {
      event.preventDefault();
      if (uploading) return setError("Wait for the video upload to finish, then save.");
      const durationSeconds = parseDuration(form.duration);
      if (form.title.trim().length < 2) return setError("Enter a lesson title.");
      if (durationSeconds === undefined) return setError("Write the length as minutes:seconds, for example 12:30.");
      if (form.videoUrl && !/^https:\/\//i.test(form.videoUrl.trim())) return setError("The video link must start with https://");
      setError("");
      onSave({ title: form.title.trim(), description: form.description.trim(), videoUrl: form.videoUrl.trim(), durationSeconds, notes: form.notes, isPreview: form.isPreview, published: form.published });
    }} noValidate>
      <TextField label="Lesson title" value={form.title} onChange={set("title")} />
      <VideoField value={form.videoUrl} onChange={set("videoUrl")} onBusy={setUploading}
        onDuration={(seconds) => setForm((current) => ({ ...current, duration: formatDuration(seconds) }))} />
      <div className="ui-form-grid">
        <TextField label="Length (mm:ss)" value={form.duration} onChange={set("duration")} placeholder="12:30" hint="Filled in automatically after an upload." />
      </div>
      <TextArea label="Description" rows={2} value={form.description} onChange={set("description")} />
      <TextArea label="Lesson notes" rows={3} value={form.notes} onChange={set("notes")} />
      <CheckboxField label="Free preview" hint="Anyone can watch this lesson before enrolling." checked={form.isPreview} onChange={set("isPreview")} />
      <CheckboxField label="Published" checked={form.published} onChange={set("published")} />
      {error && <p className="field-error">{error}</p>}
      <div className="ui-form-actions"><Button type="button" variant="ghost" onClick={onCancel} disabled={uploading}>Cancel</Button><Button type="submit" disabled={uploading}>Save lesson</Button></div>
    </form>
  );
}

function Enrollments({ course }) {
  const { data: enrollments, loading, error, reload } = useApiResource(`/admin/video-courses/${encodeURIComponent(course.id)}/enrollments`, "enrollments");
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState(null);
  async function act(action, message) {
    setNotice(null);
    try {
      await action();
      setNotice({ tone: "info", text: message });
      reload();
    } catch (actionError) {
      setNotice({ tone: "error", text: actionError.message });
    }
  }
  return (
    <section className="ui-card">
      <h2>Enrollments</h2>
      <Notice tone={notice?.tone}>{notice?.text}</Notice>
      <form className="ui-toolbar" onSubmit={(event) => { event.preventDefault(); if (email.trim()) act(() => api.post(`/admin/video-courses/${encodeURIComponent(course.id)}/enrollments`, { email: email.trim() }), "Access granted.").then(() => setEmail("")); }}>
        <TextField label="Grant access by student email" type="email" value={email} onChange={setEmail} hint="For example after confirming a bank transfer." />
        <Button type="submit" variant="outline" className="ui-toolbar-fixed">Grant access</Button>
      </form>
      {loading ? <Loader label="Loading enrollments…" /> : error ? <ErrorMessage message={error} onRetry={reload} /> : enrollments.length === 0 ? <p className="muted-text">No enrollments yet.</p> : (
        <TableWrap>
          <table className="ui-table">
            <thead><tr><th>Student</th><th>Status</th><th>Source</th><th>Enrolled</th><th>Progress</th><th>Actions</th></tr></thead>
            <tbody>
              {enrollments.map((row) => (
                <tr key={row.id}>
                  <td><Link to={`/admin/users/${row.student.id}`}>{row.student.name}</Link><div className="muted-text">{row.student.email}</div></td>
                  <td><StatusBadge status={row.status} /></td>
                  <td>{row.source}</td>
                  <td>{formatDate(row.enrolledAt)}</td>
                  <td>{row.completedLessons}/{row.totalLessons} ({row.percentage}%)</td>
                  <td>
                    <div className="ui-actions">
                      {row.status !== "active" && <button type="button" className="btn btn-outline btn-sm" onClick={() => act(() => api.patch(`/admin/enrollments/${encodeURIComponent(row.id)}`, { status: "active" }), "Access approved.")}>Approve</button>}
                      {row.status !== "revoked" && <button type="button" className="btn btn-ghost btn-sm btn-danger-text" onClick={() => window.confirm(`Remove ${row.student.name}'s access?`) && act(() => api.patch(`/admin/enrollments/${encodeURIComponent(row.id)}`, { status: "revoked" }), "Access removed.")}>Revoke</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      )}
    </section>
  );
}

export default function AdminVideoCourseEditor() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { data: course, loading, error, reload } = useApiResource(`/admin/video-courses/${encodeURIComponent(courseId)}`, "course", null);
  const [tab, setTab] = useState("details");
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState(null);

  if (loading) return <section className="admin-page admin-core"><Loader label="Loading course…" /></section>;
  if (error) return <section className="admin-page admin-core"><ErrorMessage message={error} onRetry={reload} /></section>;
  const lessons = course.lessons;

  async function run(action, message) {
    setNotice(null);
    try {
      const result = await action();
      if (message) setNotice({ tone: "info", text: typeof message === "function" ? message(result) : message });
      setEditing(null);
      reload();
    } catch (actionError) {
      setNotice({ tone: "error", text: actionError.message });
    }
  }
  const move = (index, delta) => {
    const ids = lessons.map((lesson) => lesson.id);
    [ids[index], ids[index + delta]] = [ids[index + delta], ids[index]];
    run(() => api.put(`/admin/video-courses/${encodeURIComponent(course.id)}/lessons/order`, { ids }));
  };

  return (
    <section className="admin-page admin-core">
      <Link to="/admin/video-courses" className="back-link"><ArrowLeft size={17} aria-hidden="true" /> All video courses</Link>
      <PageHeader eyebrow="VIDEO COURSE" title={course.title} actions={<Button variant="ghost" className="btn-danger-text" onClick={async () => {
        if (!window.confirm(`Remove "${course.title}"? Courses with enrollments are archived instead.`)) return;
        try { const result = await api.delete(`/admin/video-courses/${encodeURIComponent(course.id)}`); if (result.deleted) navigate("/admin/video-courses"); else { setNotice({ tone: "info", text: result.message }); reload(); } } catch (deleteError) { setNotice({ tone: "error", text: deleteError.message }); }
      }}>Delete course</Button>} />
      <Notice tone={notice?.tone}>{notice?.text}</Notice>
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "details", label: "Details" }, { value: "lessons", label: "Lessons", count: lessons.length }, { value: "enrollments", label: "Enrollments", count: course.enrollmentCount }]} />

      {tab === "details" && <CourseForm key={course.updatedAt} course={course} onSaved={reload} setNotice={setNotice} />}
      {tab === "lessons" && (
        <section className="ui-card">
          <div className="ui-card-header"><h2>Lessons</h2>{editing !== "new" && <Button variant="outline" onClick={() => setEditing("new")}><Plus size={16} aria-hidden="true" /> Add lesson</Button>}</div>
          {editing === "new" && <LessonForm onCancel={() => setEditing(null)} onSave={(body) => run(() => api.post(`/admin/video-courses/${encodeURIComponent(course.id)}/lessons`, body), "Lesson added.")} />}
          <ol className="ui-list">
            {lessons.map((lesson, index) => (
              <li key={lesson.id} className="note-item">
                {editing === lesson.id ? (
                  <LessonForm lesson={lesson} onCancel={() => setEditing(null)} onSave={(body) => run(() => api.patch(`/admin/video-lessons/${encodeURIComponent(lesson.id)}`, body), "Lesson saved.")} />
                ) : (
                  <div className="ui-list-item">
                    <div className="min-w-0"><h4>{index + 1}. {lesson.title}</h4><p>{lesson.videoUrl ? "Video linked" : "No video yet"}{lesson.durationSeconds ? ` · ${formatDuration(lesson.durationSeconds)}` : ""} · {lesson.viewers} viewers</p></div>
                    <div className="ui-actions">
                      {lesson.isPreview && <span className="ui-pill blue">Preview</span>}
                      {lesson.archived ? <span className="ui-pill">Archived</span> : !lesson.published && <span className="ui-pill amber">Hidden</span>}
                      <button type="button" className="btn btn-ghost btn-sm" aria-label="Move up" disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={16} aria-hidden="true" /></button>
                      <button type="button" className="btn btn-ghost btn-sm" aria-label="Move down" disabled={index === lessons.length - 1} onClick={() => move(index, 1)}><ArrowDown size={16} aria-hidden="true" /></button>
                      {!lesson.videoUrl && <button type="button" className="btn btn-primary btn-sm" onClick={() => setEditing(lesson.id)}><Upload size={15} aria-hidden="true" /> Add video</button>}
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(lesson.id)}>Edit</button>
                      <button type="button" className="btn btn-ghost btn-sm btn-danger-text" onClick={() => window.confirm(`Remove "${lesson.title}"?`) && run(() => api.delete(`/admin/video-lessons/${encodeURIComponent(lesson.id)}`), (result) => result.message || "Lesson deleted.")}>Delete</button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ol>
          {lessons.length === 0 && editing !== "new" && <p className="muted-text">No lessons yet. Press “Add lesson”, then upload the lesson’s video or paste its link.</p>}
        </section>
      )}
      {tab === "enrollments" && <Enrollments course={course} />}
    </section>
  );
}
