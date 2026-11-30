import { BookOpen, Code2, FileSpreadsheet, FileText, Headset, Palette, Presentation, Server, SquareTerminal } from "lucide-react";

// Icon for a learning track, from its saved icon name (or title for older records).
// Saved names come from the icon picker in AdminTrackEditor.
const BY_NAME = { Code2, Server, Palette, SquareTerminal, FileSpreadsheet, FileText, Presentation, Headset, BookOpen };

export default function TrackIcon({ track, size = 25 }) {
  const props = { size, "aria-hidden": "true" };
  const Named = BY_NAME[track?.icon];
  if (Named && track.icon !== "BookOpen") return <Named {...props} />;
  const title = track?.title || "";
  if (/software[\s-]*develop/i.test(title)) return <SquareTerminal {...props} />;
  if (/excel/i.test(title)) return <FileSpreadsheet {...props} />;
  if (/power[\s-]*point/i.test(title)) return <Presentation {...props} />;
  if (/\bword\b/i.test(title)) return <FileText {...props} />;
  if (/frontend/i.test(title)) return <Code2 {...props} />;
  if (/backend/i.test(title)) return <Server {...props} />;
  if (/design/i.test(title)) return <Palette {...props} />;
  if (/virtual assist/i.test(title)) return <Headset {...props} />;
  return <BookOpen {...props} />;
}
