// One CSV cell, safe to open in Excel, Google Sheets or LibreOffice. Text starting with
// = + - @, a tab or a carriage return would run as a formula there (for example a member named
// "=HYPERLINK(...)"), so it gets a leading apostrophe. Real numbers are left as numbers.
// Every cell is quoted.
export function csvCell(value) {
  if (value === null || value === undefined) return '""';
  if (typeof value === "number" && Number.isFinite(value)) return `"${value}"`;
  const text = String(value);
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function csvRow(values) {
  return values.map(csvCell).join(",");
}
