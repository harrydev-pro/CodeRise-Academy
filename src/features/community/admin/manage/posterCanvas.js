// Post Maker drawing: renders a poster design onto a <canvas> in the browser, so posters can be
// downloaded as PNG files or uploaded as a winner's Showcase cover. No server rendering.

export const POSTER_SIZES = [
  { value: "square", label: "Square post (1080 × 1080)", width: 1080, height: 1080 },
  { value: "portrait", label: "Portrait post (1080 × 1350)", width: 1080, height: 1350 },
  { value: "story", label: "Story / Status (1080 × 1920)", width: 1080, height: 1920 },
  { value: "landscape", label: "Landscape (1280 × 720)", width: 1280, height: 720 },
];

// Project Showcase cards show a 16:9 cover, so covers are always drawn at this size.
export const SHOWCASE_COVER_SIZE = { value: "cover", width: 1280, height: 720 };

export const POSTER_THEMES = [
  { value: "blue", label: "Blue", from: "#0b1f4d", to: "#2563eb", accent: "#facc15", ink: "#0b1f4d" },
  { value: "purple", label: "Purple", from: "#2e1065", to: "#7c3aed", accent: "#5eead4", ink: "#2e1065" },
  { value: "gold", label: "Gold", from: "#291800", to: "#b45309", accent: "#fde68a", ink: "#291800" },
  { value: "green", label: "Green", from: "#052e16", to: "#15803d", accent: "#bbf7d0", ink: "#052e16" },
  { value: "night", label: "Night", from: "#020617", to: "#1e293b", accent: "#93c5fd", ink: "#020617" },
];

const FONT = 'Inter, "Segoe UI", Arial, sans-serif';

const font = (weight, size) => `${weight} ${Math.round(size)}px ${FONT}`;

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, height / 2, width / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

// Splits text into lines that fit maxWidth (long single words are kept whole).
function wrap(ctx, text, maxWidth) {
  const lines = [];
  for (const paragraph of String(text ?? "").split(/\n/)) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

// Picks the largest font size (down to min) that fits the text in maxLines; extra lines are cut
// with an ellipsis.
function fitText(ctx, text, { weight, size, min, maxWidth, maxLines }) {
  for (let current = size; current >= min; current -= 4) {
    ctx.font = font(weight, current);
    const lines = wrap(ctx, text, maxWidth);
    if (lines.length <= maxLines) return { size: current, lines };
  }
  ctx.font = font(weight, min);
  let lines = wrap(ctx, text, maxWidth);
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/\s+\S*$/, "")}…`;
  }
  return { size: min, lines };
}

function drawCover(ctx, image, width, height) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const w = image.naturalWidth * scale;
  const h = image.naturalHeight * scale;
  ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
}

/**
 * Draws a poster on the canvas (the canvas is resized to the chosen size).
 * design: { theme, eyebrow, badge, headline, subtext, detail, footer, image (HTMLImageElement | null) }
 */
export function drawPoster(canvas, design, size) {
  const { width, height } = size;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  const theme = POSTER_THEMES.find((item) => item.value === design.theme) ?? POSTER_THEMES[0];
  const landscape = width > height;
  const s = Math.min(width, height * 1.2) / 1080;
  const pad = 72 * s;
  const maxWidth = width - pad * 2;

  // Background: gradient, then an optional photo with a dark overlay, then soft shapes.
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, theme.from);
  gradient.addColorStop(1, theme.to);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  if (design.image) {
    drawCover(ctx, design.image, width, height);
    const shade = ctx.createLinearGradient(0, 0, 0, height);
    shade.addColorStop(0, "rgba(2, 6, 23, 0.45)");
    shade.addColorStop(1, "rgba(2, 6, 23, 0.85)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = theme.accent;
  ctx.beginPath();
  ctx.arc(width * 0.92, height * 0.08, Math.max(width, height) * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(width * 0.02, height * 0.98, Math.max(width, height) * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.textBaseline = "alphabetic";

  // Top row: wordmark on the left, eyebrow pill on the right.
  const topY = pad + 44 * s;
  ctx.textAlign = "left";
  ctx.font = font(800, 42 * s);
  ctx.fillStyle = "#ffffff";
  ctx.fillText("CodeRise", pad, topY);
  const brandWidth = ctx.measureText("CodeRise ").width;
  ctx.font = font(500, 42 * s);
  ctx.fillStyle = theme.accent;
  ctx.fillText("Academy", pad + brandWidth, topY);
  const brandEnd = pad + brandWidth + ctx.measureText("Academy").width;

  const eyebrow = String(design.eyebrow ?? "").trim().toUpperCase();
  if (eyebrow) {
    ctx.font = font(700, 24 * s);
    const pillPad = 22 * s;
    const room = width - pad - (brandEnd + 24 * s) - pillPad * 2;
    let label = eyebrow;
    while (label.length > 3 && ctx.measureText(label).width > room) label = `${label.slice(0, -2)}…`;
    const pillWidth = ctx.measureText(label).width + pillPad * 2;
    const pillHeight = 52 * s;
    roundRect(ctx, width - pad - pillWidth, topY - 38 * s, pillWidth, pillHeight, pillHeight / 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "right";
    ctx.fillText(label, width - pad - pillPad, topY - 3 * s);
    ctx.textAlign = "left";
  }

  // Footer: an accent pill at the bottom.
  const footer = String(design.footer ?? "").trim();
  let regionBottom = height - pad;
  if (footer) {
    ctx.font = font(800, 30 * s);
    let label = footer;
    while (label.length > 3 && ctx.measureText(label).width > maxWidth - 64 * s) label = `${label.slice(0, -2)}…`;
    const footerHeight = 76 * s;
    const footerWidth = ctx.measureText(label).width + 64 * s;
    const footerY = height - pad - footerHeight;
    roundRect(ctx, pad, footerY, footerWidth, footerHeight, footerHeight / 2);
    ctx.fillStyle = theme.accent;
    ctx.fill();
    ctx.fillStyle = theme.ink;
    ctx.fillText(label, pad + 32 * s, footerY + footerHeight / 2 + 11 * s);
    regionBottom = footerY - 40 * s;
  }

  // Main block: badge, headline, subtext, detail, centred in the space left.
  const blocks = [];
  const badge = String(design.badge ?? "").trim();
  if (badge) {
    ctx.font = font(800, 40 * s);
    blocks.push({ kind: "badge", text: badge, height: 74 * s, gap: 30 * s });
  }
  if (String(design.headline ?? "").trim()) {
    const fitted = fitText(ctx, design.headline, { weight: 900, size: (landscape ? 92 : 112) * s, min: 52 * s, maxWidth, maxLines: landscape ? 2 : 4 });
    blocks.push({ kind: "text", ...fitted, weight: 900, color: "#ffffff", lineHeight: fitted.size * 1.04, gap: 26 * s });
  }
  if (String(design.subtext ?? "").trim()) {
    const fitted = fitText(ctx, design.subtext, { weight: 700, size: 46 * s, min: 30 * s, maxWidth, maxLines: landscape ? 2 : 3 });
    blocks.push({ kind: "text", ...fitted, weight: 700, color: theme.accent, lineHeight: fitted.size * 1.22, gap: 18 * s });
  }
  if (String(design.detail ?? "").trim()) {
    const fitted = fitText(ctx, design.detail, { weight: 500, size: 34 * s, min: 24 * s, maxWidth, maxLines: landscape ? 2 : 4 });
    blocks.push({ kind: "text", ...fitted, weight: 500, color: "rgba(255, 255, 255, 0.82)", lineHeight: fitted.size * 1.35, gap: 0 });
  }
  const heightOf = (block) => (block.kind === "badge" ? block.height : block.lines.length * block.lineHeight);
  const total = blocks.reduce((sum, block, index) => sum + heightOf(block) + (index < blocks.length - 1 ? block.gap : 0), 0);
  const regionTop = topY + 50 * s;
  let y = Math.max(regionTop, regionTop + (regionBottom - regionTop - total) / (landscape ? 2 : 1.6));

  for (const block of blocks) {
    if (block.kind === "badge") {
      ctx.font = font(800, 40 * s);
      const badgeWidth = ctx.measureText(block.text).width + 60 * s;
      roundRect(ctx, pad, y, badgeWidth, block.height, block.height / 2);
      ctx.fillStyle = theme.accent;
      ctx.fill();
      ctx.fillStyle = theme.ink;
      ctx.fillText(block.text, pad + 30 * s, y + block.height / 2 + 14 * s);
    } else {
      ctx.font = font(block.weight, block.size);
      ctx.fillStyle = block.color;
      block.lines.forEach((line, index) => ctx.fillText(line, pad, y + block.size * 0.9 + index * block.lineHeight));
    }
    y += heightOf(block) + block.gap;
  }
}

// Draws the design at `size` on a fresh canvas and returns a PNG Blob.
export async function posterBlob(design, size) {
  if (document.fonts?.ready) await document.fonts.ready;
  const canvas = document.createElement("canvas");
  drawPoster(canvas, design, size);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The poster could not be created."))), "image/png");
  });
}

export function slugForFile(text) {
  return String(text ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "coderise-post";
}
