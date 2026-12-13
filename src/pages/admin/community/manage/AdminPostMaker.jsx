import { useEffect, useMemo, useRef, useState } from "react";
import { Download, ImagePlus, Images, Trophy } from "lucide-react";

import Loader from "../../../../components/common/Loader";
import ErrorMessage from "../../../../components/feedback/ErrorMessage";
import Toast from "../../../../components/feedback/Toast";
import { getPostMakerWinners, setShowcaseCover, uploadPostImage } from "../../../../features/community/admin/manage/adminManageService";
import { ConfirmDialog, Field, SampleNotice, Switch } from "../../../../features/community/admin/manage/manageControls";
import { useToastState } from "../../../../features/community/admin/manage/manageUtils";
import {
  drawPoster, POSTER_SIZES, POSTER_THEMES, posterBlob, SHOWCASE_COVER_SIZE, slugForFile,
} from "../../../../features/community/admin/manage/posterCanvas";
import { useCommunityList } from "../../../../features/community/listHooks";

const MB = 1024 * 1024;
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
const NO_FILTERS = {};

const TEMPLATES = [
  { value: "winner", label: "Winner post", hint: "Congratulate a hackathon or competition winner." },
  { value: "announcement", label: "Announcement", hint: "News, updates and reminders." },
  { value: "promo", label: "Event promo", hint: "Invite people to a hackathon or competition." },
];

const TEMPLATE_DEFAULTS = {
  winner: { theme: "gold", eyebrow: "Winners", badge: "", headline: "", subtext: "", detail: "", footer: "Build with us on CodeRise Academy" },
  announcement: { theme: "blue", eyebrow: "Announcement", badge: "", headline: "", subtext: "", detail: "", footer: "Read more on CodeRise Academy" },
  promo: { theme: "purple", eyebrow: "Free hackathon", badge: "", headline: "", subtext: "", detail: "", footer: "Register free" },
};

function winnerDesign(event, winner, theme) {
  const members = winner.members?.length ? winner.members.join(", ") : "";
  return {
    ...TEMPLATE_DEFAULTS.winner,
    theme,
    eyebrow: `${event.kind === "hackathon" ? "Hackathon" : "Competition"} winners`,
    badge: winner.placeLabel ?? "",
    headline: winner.name,
    subtext: winner.project,
    detail: [event.title, members].filter(Boolean).join(" · "),
  };
}

export default function AdminPostMaker() {
  const { data, error, loading, reload } = useCommunityList(getPostMakerWinners, NO_FILTERS);
  const [template, setTemplate] = useState("winner");
  const [sizeValue, setSizeValue] = useState("square");
  const [design, setDesign] = useState(TEMPLATE_DEFAULTS.winner);
  const [image, setImage] = useState(null);
  const [eventKey, setEventKey] = useState("");
  const [submissionId, setSubmissionId] = useState("");
  const [useAsCover, setUseAsCover] = useState(true);
  const [busy, setBusy] = useState("");
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [toast, setToast, closeToast] = useToastState();
  const previewRef = useRef(null);
  const coverRef = useRef(null);

  const sample = Boolean(data?.isSample);
  const events = useMemo(() => data?.events ?? [], [data]);
  const event = events.find((item) => `${item.kind}:${item.id}` === eventKey) ?? null;
  const winner = event?.winners.find((item) => item.submissionId === submissionId) ?? null;
  const size = POSTER_SIZES.find((item) => item.value === sizeValue) ?? POSTER_SIZES[0];
  const showCover = template === "winner" && Boolean(winner);
  const drawn = useMemo(() => ({ ...design, image: image?.element ?? null }), [design, image]);

  // Redraw the previews whenever the design changes (after the web font has loaded).
  useEffect(() => {
    let active = true;
    const paint = () => {
      if (!active) return;
      if (previewRef.current) drawPoster(previewRef.current, drawn, size);
      if (coverRef.current) drawPoster(coverRef.current, drawn, SHOWCASE_COVER_SIZE);
    };
    paint();
    document.fonts?.ready.then(paint);
    return () => { active = false; };
  }, [drawn, size, showCover, useAsCover]);

  // Free the local background image when it is replaced or the page closes.
  useEffect(() => () => { if (image?.url) URL.revokeObjectURL(image.url); }, [image]);

  const set = (field, value) => setDesign((current) => ({ ...current, [field]: value }));

  function chooseTemplate(value) {
    setTemplate(value);
    if (value === "winner" && event && winner) setDesign(winnerDesign(event, winner, TEMPLATE_DEFAULTS.winner.theme));
    else setDesign(TEMPLATE_DEFAULTS[value]);
  }

  function chooseEvent(key) {
    setEventKey(key);
    setSubmissionId("");
  }

  function chooseWinner(id) {
    setSubmissionId(id);
    const picked = event?.winners.find((item) => item.submissionId === id);
    if (picked) setDesign((current) => winnerDesign(event, picked, current.theme));
  }

  function pickImage(file) {
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) { setToast({ type: "error", message: `${file.name} isn't a PNG, JPG or WebP image.` }); return; }
    if (file.size > 5 * MB) { setToast({ type: "error", message: `${file.name} is larger than 5 MB.` }); return; }
    const url = URL.createObjectURL(file);
    const element = new Image();
    element.onload = () => setImage({ url, element, name: file.name });
    element.onerror = () => { URL.revokeObjectURL(url); setToast({ type: "error", message: `${file.name} could not be opened.` }); };
    element.src = url;
  }

  async function download() {
    setBusy("download");
    try {
      const blob = await posterBlob(drawn, size);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${slugForFile(design.headline || design.eyebrow)}-${size.value}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setToast({ type: "success", message: "Poster downloaded." });
    } catch (downloadError) {
      setToast({ type: "error", message: downloadError.message || "The poster could not be downloaded." });
    } finally {
      setBusy("");
    }
  }

  async function saveCover() {
    setConfirmReplace(false);
    setBusy("cover");
    try {
      const blob = await posterBlob(drawn, SHOWCASE_COVER_SIZE);
      const file = new File([blob], `${slugForFile(`${winner.project} ${winner.name}`)}-showcase-cover.png`, { type: "image/png" });
      const { url } = await uploadPostImage(file, { sample });
      const result = await setShowcaseCover(winner.submissionId, url, { sample });
      setToast({
        type: "success",
        message: result?.showcase?.created
          ? `${winner.name} is now in the Project Showcase with this poster as the cover.`
          : `Showcase cover updated for ${winner.name}.`,
      });
      reload();
    } catch (saveError) {
      setToast({ type: "error", message: saveError.message || "The Showcase cover could not be saved." });
    } finally {
      setBusy("");
    }
  }

  const headlineMissing = !design.headline.trim();

  return (
    <section className="admin-page community-admin cam-page">
      <header className="community-page-header">
        <div className="min-w-0">
          <span className="eyebrow">COMMUNITY MANAGEMENT</span>
          <h1>Post Maker</h1>
          <p>Make posters for social media and WhatsApp, and give winners a cover in the Project Showcase.</p>
        </div>
      </header>

      {sample && <SampleNotice>Showcase covers are kept in this browser tab only and nothing is uploaded.</SampleNotice>}
      {loading && <Loader label="Loading winners…" />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {data && (
        <div className="cam-split cam-split-wide">
          <div className="cam-split-main">
            <div className="ui-card cam-post-preview">
              <div className="ui-card-header">
                <h2>Preview</h2>
                <span className="cam-muted-small">{size.width} × {size.height}</span>
              </div>
              <canvas ref={previewRef} className={`cam-post-canvas is-${size.value}`} role="img" aria-label={`Poster preview: ${[design.eyebrow, design.badge, design.headline, design.subtext].filter(Boolean).join(", ") || "empty poster"}`} />
              <div className="cam-editor-actions">
                <button type="button" className="btn btn-primary" onClick={download} disabled={Boolean(busy) || headlineMissing}>
                  <Download size={17} aria-hidden="true" /> {busy === "download" ? "Preparing…" : "Download PNG"}
                </button>
              </div>
              {headlineMissing && <p className="cam-muted-small">Add a headline to download the poster.</p>}
            </div>

            {showCover && (
              <div className="ui-card cam-post-cover">
                <div className="ui-card-header">
                  <h2><Images size={18} aria-hidden="true" /> Project Showcase</h2>
                  <span className={`community-tag ${winner.showcase ? "tag-green" : "tag-amber"}`}>{winner.showcase ? "In the Showcase" : "Not in the Showcase yet"}</span>
                </div>
                <div className="cam-switch-row">
                  <span id="post-cover-label">Use as Showcase cover</span>
                  <Switch checked={useAsCover} onChange={setUseAsCover} label="Use as Showcase cover" />
                </div>
                {useAsCover && (
                  <>
                    <p className="cam-muted-small">
                      Showcase cards are wide (16:9), so the cover is drawn at {SHOWCASE_COVER_SIZE.width} × {SHOWCASE_COVER_SIZE.height} with the same text and colours.
                      {!winner.showcase && " Saving also adds this winner's project to the Showcase."}
                    </p>
                    <div className="cam-post-cover-grid">
                      <figure>
                        <figcaption className="cam-muted-small">New cover</figcaption>
                        <canvas ref={coverRef} className="cam-post-canvas is-cover" role="img" aria-label="Showcase cover preview" />
                      </figure>
                      {winner.showcase?.imageUrl && (
                        <figure>
                          <figcaption className="cam-muted-small">Current cover</figcaption>
                          <img src={winner.showcase.imageUrl} alt={`Current Showcase cover of ${winner.project}`} />
                        </figure>
                      )}
                    </div>
                    <div className="cam-editor-actions">
                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={Boolean(busy) || headlineMissing}
                        onClick={() => (winner.showcase?.imageUrl ? setConfirmReplace(true) : saveCover())}
                      >
                        {busy === "cover" ? "Saving…" : winner.showcase ? "Save as Showcase cover" : "Add to Showcase with this cover"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <form className="cam-split-side ui-card cam-editor" aria-labelledby="post-editor-title" noValidate onSubmit={(formEvent) => formEvent.preventDefault()}>
            <div className="ui-card-header"><h2 id="post-editor-title">Design</h2></div>

            <fieldset className="community-fieldset">
              <legend>Template</legend>
              <div className="cam-radio-list">
                {TEMPLATES.map((item) => (
                  <label key={item.value} className={`cam-radio${template === item.value ? " is-checked" : ""}`}>
                    <input type="radio" name="post-template" checked={template === item.value} onChange={() => chooseTemplate(item.value)} />
                    <span><strong>{item.label}</strong><small>{item.hint}</small></span>
                  </label>
                ))}
              </div>
            </fieldset>

            {template === "winner" && (
              events.length === 0 ? (
                <div className="community-card community-empty">
                  <Trophy size={22} aria-hidden="true" />
                  <p className="muted-text">No results are published yet. Winners appear here after you publish hackathon or competition results.</p>
                </div>
              ) : (
                <>
                  <Field id="post-event" label="Event">
                    {(props) => (
                      <select {...props} className="ui-input" value={eventKey} onChange={(changeEvent) => chooseEvent(changeEvent.target.value)}>
                        <option value="">Choose a hackathon or competition</option>
                        {events.map((item) => (
                          <option key={`${item.kind}:${item.id}`} value={`${item.kind}:${item.id}`}>
                            {item.kind === "hackathon" ? "Hackathon" : "Competition"}: {item.title}
                          </option>
                        ))}
                      </select>
                    )}
                  </Field>
                  {event && (
                    <Field id="post-winner" label="Winner" hint={event.winners.length ? undefined : "This event has no 1st to 3rd place entries."}>
                      {(props) => (
                        <select {...props} className="ui-input" value={submissionId} onChange={(changeEvent) => chooseWinner(changeEvent.target.value)} disabled={!event.winners.length}>
                          <option value="">Choose a winner</option>
                          {event.winners.map((item) => (
                            <option key={item.submissionId} value={item.submissionId}>{item.placeLabel}: {item.name} ({item.project})</option>
                          ))}
                        </select>
                      )}
                    </Field>
                  )}
                </>
              )
            )}

            <Field id="post-size" label="Size">
              {(props) => (
                <select {...props} className="ui-input" value={sizeValue} onChange={(changeEvent) => setSizeValue(changeEvent.target.value)}>
                  {POSTER_SIZES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
              )}
            </Field>

            <fieldset className="community-fieldset">
              <legend>Colours</legend>
              <div className="cam-post-themes">
                {POSTER_THEMES.map((item) => (
                  <label key={item.value} className={`cam-post-theme${design.theme === item.value ? " is-checked" : ""}`}>
                    <input type="radio" name="post-theme" className="sr-only" checked={design.theme === item.value} onChange={() => set("theme", item.value)} />
                    <span className="cam-post-swatch" style={{ background: `linear-gradient(135deg, ${item.from}, ${item.to})`, boxShadow: `inset 0 -6px 0 ${item.accent}` }} aria-hidden="true" />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <Field id="post-eyebrow" label="Top label" optional>
              {(props) => <input {...props} className="ui-input" maxLength={40} value={design.eyebrow} onChange={(changeEvent) => set("eyebrow", changeEvent.target.value)} />}
            </Field>
            {template === "winner" && (
              <Field id="post-badge" label="Place" optional>
                {(props) => <input {...props} className="ui-input" maxLength={30} value={design.badge} onChange={(changeEvent) => set("badge", changeEvent.target.value)} />}
              </Field>
            )}
            <Field id="post-headline" label="Headline">
              {(props) => <textarea {...props} className="ui-input" rows={2} maxLength={120} value={design.headline} onChange={(changeEvent) => set("headline", changeEvent.target.value)} />}
            </Field>
            <Field id="post-subtext" label="Subheading" optional>
              {(props) => <input {...props} className="ui-input" maxLength={120} value={design.subtext} onChange={(changeEvent) => set("subtext", changeEvent.target.value)} />}
            </Field>
            <Field id="post-detail" label="Details" optional>
              {(props) => <textarea {...props} className="ui-input" rows={3} maxLength={240} value={design.detail} onChange={(changeEvent) => set("detail", changeEvent.target.value)} />}
            </Field>
            <Field id="post-footer" label="Button text" optional>
              {(props) => <input {...props} className="ui-input" maxLength={50} value={design.footer} onChange={(changeEvent) => set("footer", changeEvent.target.value)} />}
            </Field>

            <div className="community-field">
              <span className="community-field-label"><span className="cam-label">Background photo</span><span className="community-field-optional">(optional)</span></span>
              {image ? (
                <div className="cam-row-actions">
                  <span className="cam-muted-small">{image.name}</span>
                  <label className="btn btn-outline btn-sm">Replace<input type="file" className="sr-only" accept={IMAGE_TYPES.join(",")} onChange={(changeEvent) => { pickImage(changeEvent.target.files[0]); changeEvent.target.value = ""; }} /></label>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setImage(null)}>Remove</button>
                </div>
              ) : (
                <label className="community-dropzone">
                  <ImagePlus size={22} aria-hidden="true" />
                  <strong>Add a photo or <span>browse</span></strong>
                  <span>PNG, JPG or WebP, max 5 MB. It is darkened so the text stays readable.</span>
                  <input type="file" className="sr-only" accept={IMAGE_TYPES.join(",")} onChange={(changeEvent) => { pickImage(changeEvent.target.files[0]); changeEvent.target.value = ""; }} />
                </label>
              )}
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={confirmReplace}
        title="Replace the Showcase cover?"
        icon={<Images size={22} />}
        confirmLabel="Replace cover"
        busyLabel="Saving…"
        busy={busy === "cover"}
        onCancel={() => setConfirmReplace(false)}
        onConfirm={saveCover}
      >
        <p>{winner ? `${winner.project} already has a cover. Members will see the new poster on its Showcase card instead.` : ""}</p>
      </ConfirmDialog>
      <Toast message={toast?.message} type={toast?.type} onClose={closeToast} />
    </section>
  );
}
