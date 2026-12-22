import { expect, test } from "@playwright/test";
import { ROUTES } from "./routes.js";
import { loginAs } from "./auth.js";
import {
  checkPage,
  expectNoHorizontalOverflow,
  expectVisibleFocusIndicators,
} from "./helpers.js";

test.describe("Admin area", () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, "admin");
  });

  for (const path of ROUTES.admin) {
    test(`${path}: layout and accessibility`, async ({ page }, testInfo) => {
      await page.goto(path);
      await checkPage(page, testInfo, `admin${path.replace(/\//g, "-")}`);
    });

    test(`${path}: keyboard focus is visible`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      await expectVisibleFocusIndicators(page);
    });
  }

  test("sidebar fits the viewport and reserves desktop content space", async ({
    page,
    viewport,
  }) => {
    await page.goto("/admin");

    if (viewport.width < 1024) {
      await page.getByRole("button", { name: "Open admin navigation" }).click();
    }

    const sidebar = page.locator("#admin-navigation");
    await expect(sidebar).toBeVisible();
    expect(
      await sidebar.evaluate((element) => element.getBoundingClientRect().width),
    ).toBe(288);

    if (viewport.width >= 1024) {
      expect(
        await page
          .locator("main.admin-main")
          .evaluate((element) => element.getBoundingClientRect().left),
      ).toBe(288);
    }

    await expectNoHorizontalOverflow(page);
  });
});
