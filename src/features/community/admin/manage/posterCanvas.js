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

// A five-pointed star centred on (cx, cy).
function starPath(ctx, cx, cy, outer) {
  const inner = outer * 0.45;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

// Long quotes: the largest size whose lines fit in maxHeight. Never cut (the words must stay whole).
function fitQuote(ctx, text, { size, min, maxWidth, maxHeight }) {
  let current = size;
  let lines;
  for (; current >= min; current -= 2) {
    ctx.font = font(800, current);
    lines = wrap(ctx, text, maxWidth);
    if (lines.length * current * 1.25 <= maxHeight) break;
  }
  current = Math.max(current, min);
  ctx.font = font(800, current);
  return { size: current, lines: wrap(ctx, text, maxWidth) };
}

function drawCover(ctx, image, width, height) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const w = image.naturalWidth * scale;
  const h = image.naturalHeight * scale;
  ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
}

// Round photo of the person, or their initials in a round badge when there is no photo.
function drawAvatar(ctx, person, x, y, diameter, theme) {
  const r = diameter / 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + r, y + r, r, 0, Math.PI * 2);
  ctx.closePath();
  if (person.image) {
    ctx.clip();
    const scale = Math.max(diameter / person.image.naturalWidth, diameter / person.image.naturalHeight);
    const w = person.image.naturalWidth * scale;
    const h = person.image.naturalHeight * scale;
    ctx.drawImage(person.image, x + (diameter - w) / 2, y + (diameter - h) / 2, w, h);
  } else {
    ctx.fillStyle = theme.accent;
    ctx.fill();
    ctx.fillStyle = theme.ink;
    ctx.textAlign = "center";
    ctx.font = font(800, diameter * 0.38);
    ctx.fillText(String(person.initials ?? "").slice(0, 2).toUpperCase(), x + r, y + r + diameter * 0.135);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x + r, y + r, r, 0, Math.PI * 2);
  ctx.lineWidth = Math.max(2, diameter * 0.035);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.stroke();
}

/**
 * Draws a poster on the canvas (the canvas is resized to the chosen size).
 * design: { theme, eyebrow, badge, stars (0–5), quote (headline is a long quote), headline, subtext, detail, footer,
 *   image (HTMLImageElement | null), person ({ image: HTMLImageElement | null, initials } | null: a round photo beside subtext and detail) }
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
  const stars = Math.max(0, Math.min(5, Math.round(Number(design.stars) || 0)));
  if (stars) blocks.push({ kind: "stars", count: stars, height: 64 * s, gap: 34 * s });
  if (String(design.headline ?? "").trim()) {
    // Quotes (student reviews) can be long and must never be cut, so they get more, smaller lines.
    const fitted = design.quote
      ? fitQuote(ctx, `“${String(design.headline).trim()}”`, {
        size: (landscape ? 52 : 68) * s,
        min: 22 * s,
        maxWidth,
        // Room left between the top row and the footer, minus the stars, name and role lines.
        maxHeight: regionBottom - (topY + 50 * s) - (stars ? 98 * s : 0) - 190 * s,
      })
      : fitText(ctx, design.headline, { weight: 900, size: (landscape ? 92 : 112) * s, min: 52 * s, maxWidth, maxLines: landscape ? 2 : 4 });
    blocks.push({ kind: "text", ...fitted, weight: design.quote ? 800 : 900, color: "#ffffff", lineHeight: fitted.size * (design.quote ? 1.25 : 1.04), gap: 26 * s });
  }
  // With a person, the name and detail lines sit to the right of their round photo.
  const avatarSize = 124 * s;
  const indent = design.person ? avatarSize + 30 * s : 0;
  const personBlocks = [];
  if (String(design.subtext ?? "").trim()) {
    const fitted = fitText(ctx, design.subtext, { weight: 700, size: 46 * s, min: 30 * s, maxWidth: maxWidth - indent, maxLines: landscape ? 2 : 3 });
    personBlocks.push({ kind: "text", ...fitted, weight: 700, color: theme.accent, lineHeight: fitted.size * 1.22, gap: 18 * s, indent });
  }
  if (String(design.detail ?? "").trim()) {
    const fitted = fitText(ctx, design.detail, { weight: 500, size: 34 * s, min: 24 * s, maxWidth: maxWidth - indent, maxLines: landscape ? 2 : 4 });
    personBlocks.push({ kind: "text", ...fitted, weight: 500, color: "rgba(255, 255, 255, 0.82)", lineHeight: fitted.size * 1.35, gap: 0, indent });
  }
  const heightOf = (block) => (block.lines ? block.lines.length * block.lineHeight : block.height);
  if (design.person) {
    // One block: the photo and the lines beside it, centred on each other.
    const textHeight = personBlocks.reduce((sum, block, index) => sum + heightOf(block) + (index < personBlocks.length - 1 ? block.gap : 0), 0);
    blocks.push({ kind: "person", parts: personBlocks, textHeight, height: Math.max(avatarSize, textHeight), gap: 0 });
  } else {
    blocks.push(...personBlocks);
  }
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
    } else if (block.kind === "stars") {
      const radius = block.height / 2;
      for (let i = 0; i < 5; i += 1) {
        starPath(ctx, pad + radius + i * (block.height + 14 * s), y + radius, radius);
        ctx.fillStyle = i < block.count ? "#facc15" : "rgba(255, 255, 255, 0.22)";
        ctx.fill();
      }
    } else if (block.kind === "person") {
      drawAvatar(ctx, design.person, pad, y + (block.height - avatarSize) / 2, avatarSize, theme);
      ctx.textAlign = "left";
      let lineY = y + (block.height - block.textHeight) / 2;
      for (const part of block.parts) {
        ctx.font = font(part.weight, part.size);
        ctx.fillStyle = part.color;
        part.lines.forEach((line, index) => ctx.fillText(line, pad + part.indent, lineY + part.size * 0.9 + index * part.lineHeight));
        lineY += heightOf(part) + part.gap;
      }
    } else {
      ctx.font = font(block.weight, block.size);
      ctx.fillStyle = block.color;
      block.lines.forEach((line, index) => ctx.fillText(line, pad + (block.indent || 0), y + block.size * 0.9 + index * block.lineHeight));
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
