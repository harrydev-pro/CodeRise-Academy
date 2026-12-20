// "admin" is the administrator role. "instructor" is its earlier name; the server treats
// both the same, so the interface does too.
export function isAdminRole(role) {
  return role === "admin" || role === "instructor";
}

// A community judge: an admin account the server limits to the community hackathons,
// competitions and submissions it is assigned to (/auth/me sends communityRole: "reviewer").
export function isCommunityJudge(user) {
  return isAdminRole(user?.role) && user?.communityRole === "reviewer";
}

export const JUDGE_HOME_PATH = "/admin/community/submissions";

// Admin pages a judge may open (plus their own notifications, linked from the header bell).
// Editors (/new, /edit) and participant lists stay full-admin only.
const JUDGE_PATH_PREFIXES = ["/admin/community/hackathons", "/admin/community/competitions", "/admin/community/submissions", "/admin/notifications"];
export function judgeCanOpen(pathname) {
  if (!JUDGE_PATH_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) return false;
  return !/\/(new|edit|participants)(\/|$)/.test(pathname);
}

export function homePathFor(user) {
  if (isCommunityJudge(user)) return JUDGE_HOME_PATH;
  return isAdminRole(user?.role) ? "/admin" : "/dashboard";
}
