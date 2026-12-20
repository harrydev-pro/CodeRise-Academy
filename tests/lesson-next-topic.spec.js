import { expect, test } from "@playwright/test";
import { loginAs } from "./auth.js";

// Regression: after marking a topic complete, "Next topic" reused the page and showed the next
// topic as already completed (button disabled, quiz link hidden) until a full reload.
const lessons = {
  "t1": { id: "t1", trackId: "track-1", title: "Topic one", nextTopic: { id: "t2", title: "Topic two" } },
  "t2": { id: "t2", trackId: "track-1", title: "Topic two", previousTopic: { id: "t1", title: "Topic one" } },
};

test("the next topic is not shown as completed after finishing the previous one", async ({ page }) => {
  await loginAs(page, "student");
  const done = [];
  await page.route(/\/api\/learning\/progress(\?.*)?$/, (route) => {
    const progress = done.map((lessonId) => ({ lessonId, trackId: "track-1" }));
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ progress, data: { progress } }) });
  });
  await page.route(/\/api\/learning\/lessons\/[^/]+\/complete$/, (route) => {
    done.push("t1");
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: { progress: [] } }) });
  });
  await page.route(/\/api\/learning\/lessons\/[^/?]+(\?.*)?$/, (route) => {
    const id = decodeURIComponent(new URL(route.request().url()).pathname.split("/").pop());
    const lesson = lessons[id];
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ lesson, data: { lesson } }) });
  });

  await page.goto("/free-learning/track-1/lessons/t1");
  await page.getByRole("button", { name: "Mark as complete" }).click();
  await expect(page.getByRole("button", { name: "Completed" })).toBeVisible();

  await page.getByRole("link", { name: /Topic two/ }).click();
  await expect(page.getByRole("heading", { name: "Topic two" }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Mark as complete" })).toBeEnabled();
});
