// Every checkout redirect goes through here, so a tampered or misconfigured API response can
// never send a student to a look-alike card page. Matches the backend's own check: https only,
// and paystack.com or one of its subdomains (checkout.paystack.com for one-off payments).
export function assertPaystackUrl(value) {
  let url;
  try {
    url = new URL(String(value ?? ""));
  } catch {
    url = null;
  }
  const trusted = url && url.protocol === "https:" && !url.username && !url.password
    && (url.hostname === "paystack.com" || url.hostname.endsWith(".paystack.com"));
  if (!trusted) throw new Error("We couldn't verify the secure payment page. Please contact support.");
  return url.href;
}

// Sends the browser to a verified Paystack page. Throws (without navigating) when the URL is not trusted.
export function redirectToPaystack(value) {
  window.location.assign(assertPaystackUrl(value));
}
