// Program fees and video course prices are in US dollars. Whole amounts show without
// cents ($150); amounts with cents keep them ($9.99). Older payments recorded in another
// currency (e.g. NGN) still show in that currency when it is passed in.
export function formatCurrency(amount, currency = 'USD') {
  const numericAmount = Number(amount ?? 0);
  const code = String(currency || 'USD').toUpperCase();

  if (!Number.isFinite(numericAmount)) {
    return `${code} 0`;
  }

  return new Intl.NumberFormat(code === 'NGN' ? 'en-NG' : 'en-US', {
    style: 'currency',
    currency: code,
    minimumFractionDigits: Number.isInteger(numericAmount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(numericAmount);
}
