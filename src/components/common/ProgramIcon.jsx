import { BookOpen, Code2, FileSpreadsheet, FileText, Headset, Palette, Presentation, Server, SquareTerminal } from "lucide-react";

// Icon for a training program, chosen by its id (or title for older and newer records).
export default function ProgramIcon({ program, size = 28 }) {
  const props = { size, "aria-hidden": "true" };
  const id = program?.id || "";
  const title = program?.title || "";
  const text = `${id} ${title}`;
  if (id === "product-design" || /product design|ui\/?ux/i.test(title)) return <Palette {...props} />;
  if (id === "frontend-development" || /frontend/i.test(title)) return <Code2 {...props} />;
  if (id === "backend-development" || /backend/i.test(title)) return <Server {...props} />;
  if (id === "virtual-assistant" || /virtual assist/i.test(title)) return <Headset {...props} />;
  if (/software[\s-]*develop/i.test(text)) return <SquareTerminal {...props} />;
  if (/excel/i.test(text)) return <FileSpreadsheet {...props} />;
  if (/power[\s-]*point/i.test(text)) return <Presentation {...props} />;
  if (/\bword\b|ms[\s-]*word/i.test(text)) return <FileText {...props} />;
  return <BookOpen {...props} />;
}
