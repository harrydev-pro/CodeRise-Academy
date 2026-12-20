// Screens whose behaviour follows backend security rules:
//   - competition ranking / publishing is admin-only (judges get a read-only view),
//   - uploaded-file lessons complete from real watch time, not a manual button,
//   - a pending team invite is for one role, so the join dialog locks that role.
import { expect, test } from "@playwright/test";
import { loginAs } from "./auth.js";

const json = (route, data, status = 200) =>
  route.fulfill({ status, contentType: "application/json", body: JSON.stringify({ data }) });

const competitionResults = (viewerRole) => ({
  viewerRole,
  published: false,
  total: 2,
  scored: 2,
  competition: { id: "c1", number: 7, title: "Landing page sprint", status: "judging", judges: [{ id: "j1", name: "Judge" }], prizes: {} },
  entries: [
    { id: "e1", entrant: "Ada", initials: "A", entryTitle: "Entry A", avgScore: 9.1, judgesDone: 1, judgesTotal: 1, placement: "first" },
    { id: "e2", entrant: "Bola", initials: "B", entryTitle: "Entry B", avgScore: 8.4, judgesDone: 1, judgesTotal: 1, placement: "none" },
  ],
});

for (const [viewerRole, canEdit] of [["admin", true], ["reviewer", false]]) {
  test(`competition results: ${viewerRole} ${canEdit ? "can" : "cannot"} change the ranking`, async ({ page }) => {
    await loginAs(page, "admin");
    await page.route(/\/api\/admin\/community\/competitions\/c1\/results/, (route) => json(route, competitionResults(viewerRole)));
    await page.goto("/admin/community/competitions/c1/results");
    await expect(page.getByRole("heading", { name: /Landing page sprint · Results/ })).toBeVisible({ timeout: 30000 });

    const controls = [
      page.getByRole("button", { name: "Save ranking" }),
      page.getByRole("button", { name: "Publish results" }),
      page.getByRole("button", { name: "Move Ada down" }),
      page.getByRole("combobox", { name: "Placement for Ada" }),
    ];
    for (const control of controls) {
      if (canEdit) await expect(control).toBeVisible();
      else await expect(control).toHaveCount(0);
    }
    if (!canEdit) await expect(page.getByText("Only an admin can set the final ranking")).toBeVisible();
  });
}

function mockLesson(page, videoUrl, progress) {
  return Promise.all([
    page.route(/\/api\/catalog\/video-courses\/vc1(\?.*)?$/, (route) => json(route, { course: { id: "vc1", title: "Course", lessons: [{ id: "l1", title: "Lesson one" }] } })),
    page.route(/\/api\/video\/courses\/vc1\/access(\?.*)?$/, (route) => json(route, { access: { enrollment: { status: "active" } }, lessons: [] })),
    page.route(/\/api\/video\/courses\/vc1\/lessons\/l1(\?.*)?$/, (route) => json(route, { lesson: { id: "l1", title: "Lesson one", videoUrl } })),
    page.route(/\/api\/video\/lessons\/l1\/progress$/, (route) => {
      progress.push(route.request().postDataJSON());
      return json(route, { progress: { completed: false } });
    }),
  ]);
}

test("uploaded lesson videos complete from watch time, not a button", async ({ page }) => {
  await loginAs(page, "student");
  const progress = [];
  await mockLesson(page, "https://cdn.example.com/lesson.mp4", progress);
  await page.goto("/video-courses/vc1/lessons/l1");

  await expect(page.getByText("This lesson completes when you've watched most of the video.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Mark as complete" })).toHaveCount(0);

  // The video "ends" but the server says not enough was watched: say so instead of doing nothing.
  await page.locator("video").evaluate((video) => video.dispatchEvent(new Event("ended")));
  await expect(page.getByText(/Not completed yet/)).toBeVisible();
  expect(progress.at(-1)).toEqual(expect.objectContaining({ positionSeconds: expect.any(Number) }));
  expect(progress.at(-1)).toHaveProperty("durationSeconds");
});

test("YouTube lessons keep the manual Mark as complete button", async ({ page }) => {
  await loginAs(page, "student");
  await mockLesson(page, "https://www.youtube.com/watch?v=dQw4w9WgXcQ", []);
  await page.goto("/video-courses/vc1/lessons/l1");
  await expect(page.getByRole("button", { name: "Mark as complete" })).toBeVisible();
});

test("a pending invite locks the join dialog to the invited role", async ({ page }) => {
  await loginAs(page, "student");
  const joins = [];
  await page.route(/\/api\/community\/collaborations\/col1(\?.*)?$/, (route) => json(route, {
    collaboration: {
      id: "col1", title: "Ticketing app", teamType: "squad", category: "Web", summary: "Build it", brief: "Build it", skills: [], level: "beginner",
      duration: "2 weeks", access: "free", minMembers: 2, maxMembers: 4, deadline: "2027-02-01T00:00:00Z", pointsPerMember: 10, reviewer: "",
      roles: [{ id: "frontend", name: "Frontend developer" }, { id: "design", name: "Designer" }],
      teams: [{ id: "t1", name: "Team Nova", leaderName: "Lead", memberInitials: ["L"], maxMembers: 4, openRoles: ["frontend", "design"], status: "forming", viewerInvite: { roleId: "design" } }],
      deliverables: [],
    },
    viewerHasPremium: false, viewerTeam: null, viewerRequest: null, viewerLock: null,
  }));
  await page.route(/\/api\/community\/collaborations\/col1\/teams\/t1\/join-requests$/, (route) => {
    joins.push(route.request().postDataJSON());
    return json(route, { request: { id: "r1", teamId: "t1", roleId: "design", status: "accepted" }, joined: true }, 201);
  });
  await page.goto("/community/collaborate/col1");

  await expect(page.getByText("You're invited as Designer")).toBeVisible();
  await page.getByRole("button", { name: "Join Team Nova as Designer" }).click();
  const dialog = page.getByRole("dialog");
  const designer = dialog.getByRole("radio", { name: "Designer" });
  await expect(designer).toBeChecked();
  await expect(designer).toBeDisabled();
  await expect(dialog.getByRole("radio", { name: "Frontend developer" })).toHaveCount(0);
  await dialog.getByRole("button", { name: "Join team" }).click();
  await expect(page.getByText("You joined Team Nova as Designer.")).toBeVisible();
  expect(joins[0]).toEqual(expect.objectContaining({ roleId: "design" }));
});
