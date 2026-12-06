import { requestData } from "../../../../services/api/dataClient";

// Admin Community > Judges. Full admins only; the backend checks the role on every call.
//
// Endpoints and response shapes
//   GET    /admin/community/judges
//          -> { judges: [judge], stats: { total, judges, admins, active } }
//          judge: { id, name, email, kind: "judge" | "admin", title, active, accountStatus,
//                   hackathons, competitions, addedAt, canRemove }
//   POST   /admin/community/judges            { email, title } -> { judge, created, promoted }
//          404 when no account uses the email. A student is promoted to a judge account (they
//          must sign in again); a full admin only gets a staff row and is never downgraded.
//   PATCH  /admin/community/judges/:userId    { title?, active? } -> { judge }
//   DELETE /admin/community/judges/:userId    restricted judges only -> { removed, id }
//          Removes them from every hackathon and competition and makes the account a student again.

const send = (method, path, body) => requestData(path, undefined, { method, body: body === undefined ? undefined : JSON.stringify(body) });
const enc = encodeURIComponent;

export const getJudges = () => requestData("/admin/community/judges");
export const addJudge = ({ email, title }) => send("POST", "/admin/community/judges", { email, title });
export const updateJudge = (id, changes) => send("PATCH", `/admin/community/judges/${enc(id)}`, changes);
export const removeJudge = (id) => send("DELETE", `/admin/community/judges/${enc(id)}`);
