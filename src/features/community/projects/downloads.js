// A link that makes the browser save the file instead of opening it.
// Cloudinary serves a file as a download when the URL carries the fl_attachment flag
// (…/image/upload/fl_attachment/v123/file.png). Other hosts are returned unchanged; the
// <a download> attribute then works for same-origin files and opens the rest in a tab.
export function downloadUrl(url) {
  if (typeof url !== "string") return url;
  const match = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/(?:image|raw|video)\/upload\/)(.*)$/.exec(url);
  if (!match || match[2].startsWith("fl_attachment")) return url;
  return `${match[1]}fl_attachment/${match[2]}`;
}
