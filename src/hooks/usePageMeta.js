import { useEffect } from "react";
import { DEFAULT_DESCRIPTION, DEFAULT_IMAGE, SITE_NAME, SITE_URL } from "../config/seo";

function setTag(selector, create, attribute, value) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = create();
    document.head.appendChild(element);
  }
  element.setAttribute(attribute, value);
}

const meta = (key, name, value) =>
  setTag(`meta[${key}="${name}"]`, () => {
    const element = document.createElement("meta");
    element.setAttribute(key, name);
    return element;
  }, "content", value);

function shorten(text, length = 160) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  return clean.length > length ? `${clean.slice(0, length - 1).trimEnd()}…` : clean;
}

// Writes the page title, description, canonical link, robots rule, link-preview tags and an
// optional structured-data block (JSON-LD) into <head>. Each call replaces the previous page's.
export function applyPageMeta({ title, description, path = "/", image, noindex = false, jsonLd = null }) {
  const pageTitle = title || SITE_NAME;
  const pageDescription = shorten(description || DEFAULT_DESCRIPTION);
  const url = `${SITE_URL}${path === "/" ? "/" : path}`;
  const pageImage = image || DEFAULT_IMAGE;

  document.title = pageTitle;
  meta("name", "description", pageDescription);
  meta("name", "robots", noindex ? "noindex, nofollow" : "index, follow");
  setTag('link[rel="canonical"]', () => {
    const element = document.createElement("link");
    element.setAttribute("rel", "canonical");
    return element;
  }, "href", url);

  meta("property", "og:title", pageTitle);
  meta("property", "og:description", pageDescription);
  meta("property", "og:url", url);
  meta("property", "og:image", pageImage);
  meta("name", "twitter:title", pageTitle);
  meta("name", "twitter:description", pageDescription);
  meta("name", "twitter:image", pageImage);

  const existing = document.getElementById("page-jsonld");
  if (!jsonLd) {
    existing?.remove();
    return;
  }
  const script = existing || Object.assign(document.createElement("script"), { id: "page-jsonld", type: "application/ld+json" });
  script.textContent = JSON.stringify(jsonLd);
  if (!existing) document.head.appendChild(script);
}

// For pages whose title comes from loaded data. Does nothing until `meta.title` is set.
export function usePageMeta(meta) {
  const key = meta?.title ? JSON.stringify(meta) : "";
  useEffect(() => {
    if (key) applyPageMeta(JSON.parse(key));
  }, [key]);
}
