// Every price is in Nigerian naira (₦). Whole amounts show without kobo (₦7,500); amounts
// with kobo keep them (₦7,500.50). Older payments recorded in another currency (e.g. USD)
// still show in that currency when it is passed in.
export function formatCurrency(amount, currency = 'NGN') {
  const numericAmount = Number(amount ?? 0);
  const code = String(currency || 'NGN').toUpperCase();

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
