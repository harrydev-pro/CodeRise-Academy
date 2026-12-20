// Every Paystack redirect goes through here, so a tampered or misconfigured API response can
// never send a student to a look-alike card page. The rules match the backend's own checks:
//   - checkout (authorizationUrl from a "Pay" button): https://checkout.paystack.com only
//     (src/payments/paystack.js in the backend).
//   - hosted account pages (the "update card" link for Premium renewals): https on paystack.com
//     or one of its subdomains (src/community/premium/paystackSubscriptions.js in the backend).
// No user name or password in the URL, and no custom port.
const UNTRUSTED_MESSAGE = "We couldn't verify the secure payment page. Please contact support.";

function parseHttps(value) {
  let url;
  try {
    url = new URL(String(value ?? ""));
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  return url;
}

// True only for a Paystack hosted checkout page (https://checkout.paystack.com/...).
export function isPaystackCheckoutUrl(value) {
  const url = parseHttps(value);
  return Boolean(url && url.hostname === "checkout.paystack.com");
}

// True for any https page on paystack.com (used for the hosted "update card" page).
export function isPaystackHostedUrl(value) {
  const url = parseHttps(value);
  return Boolean(url && (url.hostname === "paystack.com" || url.hostname.endsWith(".paystack.com")));
}

// Returns the normalised checkout URL, or throws when it is not https://checkout.paystack.com.
export function assertPaystackUrl(value) {
  if (!isPaystackCheckoutUrl(value)) throw new Error(UNTRUSTED_MESSAGE);
  return new URL(String(value)).href;
}

// Sends the browser to a verified Paystack checkout. Throws (without navigating) when the URL is not trusted.
export function redirectToPaystack(value) {
  window.location.assign(assertPaystackUrl(value));
}

// Sends the browser to a verified Paystack account page (for example the "update card" link).
export function redirectToPaystackPage(value) {
  if (!isPaystackHostedUrl(value)) throw new Error(UNTRUSTED_MESSAGE);
  window.location.assign(new URL(String(value)).href);
}
