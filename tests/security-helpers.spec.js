// Unit-style checks for the small security helpers, run inside the browser through the Vite dev
// server (the modules are loaded straight from /src, so no extra test runner is needed).
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Any same-origin page works; the helpers are imported on demand below.
  await page.route("**/api/**", (route) => route.fulfill({ status: 503, json: { error: "offline in tests" } }));
  await page.goto("/");
});

test("csvCell neutralises spreadsheet formulas", async ({ page }) => {
  const cells = await page.evaluate(async () => {
    const { csvCell, csvRow } = await import("/src/utils/csv.js");
    return {
      formula: csvCell('=HYPERLINK("https://evil.example","x")'),
      plus: csvCell("+1-555"),
      minus: csvCell("-2+3"),
      at: csvCell("@SUM(A1)"),
      tab: csvCell("\t=1"),
      cr: csvCell("\r=1"),
      plain: csvCell("Ada Lovelace"),
      number: csvCell(-42),
      empty: csvCell(null),
      row: csvRow(["a", "=b"]),
    };
  });
  expect(cells.formula).toBe(`"'=HYPERLINK(""https://evil.example"",""x"")"`);
  expect(cells.plus).toBe(`"'+1-555"`);
  expect(cells.minus).toBe(`"'-2+3"`);
  expect(cells.at).toBe(`"'@SUM(A1)"`);
  expect(cells.tab).toBe(`"'\t=1"`);
  expect(cells.cr).toBe(`"'\r=1"`);
  expect(cells.plain).toBe(`"Ada Lovelace"`);
  expect(cells.number).toBe(`"-42"`);
  expect(cells.empty).toBe(`""`);
  expect(cells.row).toBe(`"a","'=b"`);
});

test("Paystack redirects only go to Paystack", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const { isPaystackCheckoutUrl, isPaystackHostedUrl, assertPaystackUrl } = await import("/src/utils/paystackUrl.js");
    const checkout = [
      "https://checkout.paystack.com/abc123",
      "http://checkout.paystack.com/abc123",
      "https://checkout.paystack.com.evil.example/abc",
      "https://evil.example/?next=https://checkout.paystack.com",
      "https://user:pass@checkout.paystack.com/abc",
      "https://checkout.paystack.com:8443/abc",
      "https://paystack.com/pay/abc",
      "javascript:alert(1)",
      "",
      null,
    ].map((url) => isPaystackCheckoutUrl(url));
    const hosted = [
      "https://paystack.com/manage/subscriptions/abc",
      "https://checkout.paystack.com/abc",
      "https://notpaystack.com/abc",
      "https://paystack.com.evil.example/abc",
    ].map((url) => isPaystackHostedUrl(url));
    let thrown = "";
    try { assertPaystackUrl("https://evil.example/pay"); } catch (error) { thrown = error.message; }
    return { checkout, hosted, thrown, ok: assertPaystackUrl("https://checkout.paystack.com/abc123") };
  });
  expect(result.checkout).toEqual([true, false, false, false, false, false, false, false, false, false]);
  expect(result.hosted).toEqual([true, true, false, false]);
  expect(result.thrown).toMatch(/couldn't verify/i);
  expect(result.ok).toBe("https://checkout.paystack.com/abc123");
});

test("safeHref and isInternalPath reject unsafe links", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const { safeHref, isInternalPath } = await import("/src/utils/safeHref.js");
    return {
      href: ["javascript:alert(1)", "data:text/html,x", "https://example.com/a", "/community", "//evil.example", "/\\evil.example"].map(safeHref),
      internal: ["/community/events", "//evil.example", "/\\evil.example", "https://example.com", "javascript:alert(1)"].map(isInternalPath),
    };
  });
  expect(result.href).toEqual([undefined, undefined, "https://example.com/a", "/community", undefined, undefined]);
  expect(result.internal).toEqual([true, false, false, false, false]);
});
