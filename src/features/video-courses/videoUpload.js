import { api } from "../../services/api/api";

// Lesson videos go from the admin's browser straight to Cloudinary (the server only signs the
// upload), in 20 MB pieces so large files work and a progress bar can be shown.
const CHUNK_BYTES = 20 * 1024 * 1024;
export const VIDEO_ACCEPT = "video/mp4,video/quicktime,video/webm,video/x-m4v,.mp4,.mov,.webm,.m4v";
export const VIDEO_EXTENSIONS = /\.(mp4|mov|webm|m4v)$/i;

function sendChunk({ url, fields, blob, fileName, range, uploadId, onProgress, signal }) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const form = new FormData();
    for (const [key, value] of Object.entries(fields)) form.append(key, String(value));
    form.append("file", blob, fileName);
    xhr.open("POST", url);
    xhr.setRequestHeader("X-Unique-Upload-Id", uploadId);
    xhr.setRequestHeader("Content-Range", range);
    xhr.upload.onprogress = (event) => { if (event.lengthComputable) onProgress(event.loaded); };
    xhr.onload = () => {
      let body;
      try { body = JSON.parse(xhr.responseText || "{}"); } catch { body = {}; }
      if (xhr.status >= 200 && xhr.status < 300) resolve(body);
      else reject(new Error(body?.error?.message ? `Upload failed: ${body.error.message}` : "The video could not be uploaded. Please try again."));
    };
    xhr.onerror = () => reject(new Error("The upload was interrupted. Check your connection and try again."));
    xhr.onabort = () => reject(Object.assign(new Error("Upload cancelled."), { cancelled: true }));
    signal?.addEventListener("abort", () => xhr.abort(), { once: true });
    xhr.send(form);
  });
}

// Uploads `file` and resolves with { url, durationSeconds }. onProgress gets 0–100.
export async function uploadLessonVideo(file, { onProgress = () => {}, signal } = {}) {
  if (!VIDEO_EXTENSIONS.test(file.name)) throw new Error("Choose an MP4, MOV, WebM or M4V video file.");
  if (!file.size) throw new Error("That file is empty.");
  const upload = await api.post("/admin/video-uploads/signature", {}, "upload");
  const fields = { ...upload.params, api_key: upload.apiKey, signature: upload.signature };
  const uploadId = `crv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  let result = null;
  for (let start = 0; start < file.size; start += CHUNK_BYTES) {
    const end = Math.min(start + CHUNK_BYTES, file.size);
    result = await sendChunk({
      url: upload.uploadUrl, fields, blob: file.slice(start, end), fileName: file.name, uploadId, signal,
      range: `bytes ${start}-${end - 1}/${file.size}`,
      onProgress: (loaded) => onProgress(Math.min(99, Math.round(((start + loaded) / file.size) * 100))),
    });
  }
  if (!result?.secure_url) throw new Error("The video was uploaded but no link came back. Please try again.");
  onProgress(100);
  // Cloudinary converts on request: an .mp4 link plays in every browser, unlike .mov.
  const url = result.secure_url.replace(/\.(mov|m4v)$/i, ".mp4");
  return { url, durationSeconds: Number.isFinite(result.duration) ? Math.round(result.duration) : null };
}
