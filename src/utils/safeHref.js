// Keeps links that people type in (project links, attachments, reported content) safe to click.
// Allows web links (http/https), same-site paths ("/api/..."), and files picked on this device
// (blob:). Anything else, such as javascript: or data: links, becomes undefined so no link is made.
const ALLOWED_PROTOCOLS = new Set(["https:", "http:", "blob:", "mailto:"]);

export function safeHref(value) {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.startsWith("/\\")) return trimmed;
  try {
    const url = new URL(trimmed);
    return ALLOWED_PROTOCOLS.has(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}
