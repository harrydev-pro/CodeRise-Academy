import { expect, test } from "@playwright/test";
import { loginAs, mockApi } from "./auth.js";

const json = (route, body, status = 200) =>
  route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });

const student = {
  id: 1,
  name: "Test User",
  fullName: "Test User",
  email: "test@example.com",
  role: "student",
  is_verified: true,
};

// Lets /auth/login succeed and /auth/me report the account from then on.
async function allowSignIn(page, { signedIn = false } = {}) {
  const state = { signedIn };
  await page.route(/\/api\/auth\/me(\?.*)?$/, (route) => {
    if (route.request().method() !== "GET") return route.fallback();
    return state.signedIn
      ? json(route, { data: { user: student } })
      : json(route, { message: "Not authenticated" }, 401);
  });
  await page.route(/\/api\/auth\/login$/, (route) => {
    state.signedIn = true;
    return json(route, { data: { user: student } });
  });
  return state;
}

async function signIn(page) {
  await page.getByLabel("Email address").fill("test@example.com");
  await page.getByLabel("Password", { exact: true }).fill("Password123!");
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("a 401 from the API signs the student out and brings them back after signing in", async ({ page }) => {
  await mockApi(page);
  await allowSignIn(page, { signedIn: true });
  let dashboardCalls = 0;
  await page.route(/\/api\/learning\/dashboard/, (route) => {
    dashboardCalls += 1;
    if (dashboardCalls === 1) return json(route, { message: "Session expired. Please sign in again." }, 401);
    return json(route, { dashboard: {}, data: { dashboard: {} } });
  });

  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/, { timeout: 15000 });
  await expect(page.getByRole("alert").filter({ hasText: "Your session ended, please sign in again." })).toBeVisible();

  await signIn(page);
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("old /community/collaborations/:id links open the collaboration page", async ({ page }) => {
  await loginAs(page, "student");
  await page.goto("/community/collaborations/collab-42?ref=notification");
  await expect(page).toHaveURL(/\/community\/collaborate\/collab-42\?ref=notification$/);
});

test("a guest's application form is still filled in after signing in", async ({ page }) => {
  await mockApi(page);
  await allowSignIn(page);
  const programs = [{ id: "p1", title: "Frontend Bootcamp", originalPrice: 150000, duration: "12 weeks" }];
  await page.route(/\/api\/catalog\/programs(\?.*)?$/, (route) => json(route, { programs, data: { programs } }));

  await page.goto("/apply/p1");
  await page.locator('[name="fullName"]').fill("Guest Applicant");
  await page.locator('[name="email"]').fill("guest@example.com");
  await page.locator('[name="phone"]').fill("08012345678");
  await page.locator('[name="skillLevel"]').selectOption("Beginner");
  await page.locator('[name="learningGoals"]').fill("Build real websites");
  await page.locator('[name="reason"]').fill("I want to change careers into tech.");
  await page.locator('[name="acceptedTerms"]').check();
  await page.locator('form button[type="submit"]').click();

  await expect(page).toHaveURL(/\/login$/, { timeout: 15000 });
  await signIn(page);

  await expect(page).toHaveURL(/\/apply\/p1$/);
  await expect(page.locator('[name="fullName"]')).toHaveValue("Guest Applicant");
  await expect(page.locator('[name="phone"]')).toHaveValue("08012345678");
  await expect(page.locator('[name="skillLevel"]')).toHaveValue("Beginner");
  await expect(page.locator('[name="reason"]')).toHaveValue("I want to change careers into tech.");
  await expect(page.locator('[name="acceptedTerms"]')).toBeChecked();
});
