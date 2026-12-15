import { Link } from "react-router-dom";
import { Download, ExternalLink } from "lucide-react";

import Loader from "../../../../components/common/Loader";
import ErrorMessage from "../../../../components/feedback/ErrorMessage";
import Toast from "../../../../components/feedback/Toast";
import {
  getAdminLeaderboard,
  LEADERBOARD_PAGE_SIZE,
  LEADERBOARD_PERIODS,
} from "../../../../features/community/admin/manage/adminManageService";
import { FilterSelect, SampleNotice, StatusTabs } from "../../../../features/community/admin/manage/manageControls";
import { downloadCsv, numberFormat, useToastState } from "../../../../features/community/admin/manage/manageUtils";
import { Pager } from "../../../../features/community/listControls";
import { readPage, useCommunityList, useUrlFilters } from "../../../../features/community/listHooks";

const PERIODS = LEADERBOARD_PERIODS.map((item) => item.value);

function readFilters(params) {
  return {
    period: PERIODS.includes(params.get("period")) ? params.get("period") : "monthly",
    category: params.get("category") ?? "",
    page: readPage(params),
  };
}

function change(entry) {
  const value = Number(entry.change);
  if (!Number.isFinite(value) || value === 0) return { label: "–", tone: "neutral" };
  return value > 0 ? { label: `▲ ${value}`, tone: "green" } : { label: `▼ ${Math.abs(value)}`, tone: "red" };
}

// Admin view of the Community leaderboard: the same rankings members see, with each member's
// email and account status, filters for period and track, and a CSV export of the page.
export default function AdminCommunityLeaderboard() {
  const { params, update } = useUrlFilters();
  const filters = readFilters(params);
  const list = useCommunityList(getAdminLeaderboard, filters);
  const [toast, setToast, closeToast] = useToastState();
  const data = list.data;
  // Read through ?. everywhere outside the {data && …} block: the React Compiler can evaluate
  // these while the list is still loading (data === null).
  const entries = data?.entries ?? [];

  function exportPage() {
    if (!data) return;
    const rows = [["Rank", "Name", "Username", "Email", "Track", "Points", "Plan", "Account"],
      ...entries.map((entry) => [entry.rank, entry.name, entry.username ? `@${entry.username}` : "", entry.email, entry.category, entry.points, entry.premium ? "Premium" : "Free", entry.status])];
    downloadCsv(`leaderboard-${data?.period ?? "monthly"}${filters.category ? `-${filters.category}` : ""}-page-${data?.pagination?.page ?? 1}.csv`, rows);
    setToast({ type: "success", message: "The members on this page were exported as CSV." });
  }

  const pageSize = data?.pagination?.pageSize ?? LEADERBOARD_PAGE_SIZE;

  return (
    <section className="admin-page community-admin cam-page">
      <header className="community-page-header">
        <div className="min-w-0">
          <span className="eyebrow">COMMUNITY</span>
          <h1>Leaderboard</h1>
          <p>The same rankings members see on the Community leaderboard, with each member&apos;s email and account status.</p>
        </div>
        <Link to="/community/leaderboard" className="btn btn-outline">
          <ExternalLink size={17} aria-hidden="true" /> View as members see it
        </Link>
      </header>

      {data?.isSample && <SampleNotice>The leaderboard API is not available on this dev server, so the list is empty.</SampleNotice>}
      {list.loading && <Loader label="Loading the leaderboard…" />}
      {list.error && <ErrorMessage message={list.error} onRetry={list.reload} />}

      {data && (
        <>
          <StatusTabs
            label="Period"
            value={filters.period}
            onChange={(period) => update({ period: period === "monthly" ? "" : period, page: "" })}
            tabs={LEADERBOARD_PERIODS}
          />

          <div className="cam-table-filters cam-table-filters-bare">
            <FilterSelect
              hideLabel
              label="Track"
              value={filters.category}
              onChange={(category) => update({ category, page: "" })}
              options={[{ value: "", label: "All tracks" }, ...data.categories.map((track) => ({ value: track, label: track }))]}
            />
            {data.periodLabel && <p className="muted-text cam-grow">{data.periodLabel}</p>}
            <button type="button" className="btn btn-outline" onClick={exportPage} disabled={data.entries.length === 0}>
              <Download size={17} aria-hidden="true" /> Export CSV
            </button>
          </div>

          <section className={`ui-card community-admin-table-card${list.refreshing ? " is-refreshing" : ""}`} aria-busy={list.refreshing} aria-label="Leaderboard">
            {data.entries.length === 0 ? (
              <div className="community-empty"><h2>No points yet</h2><p className="muted-text">Nobody has earned points in this period{filters.category ? " and track" : ""} yet.</p></div>
            ) : (
              <div className="community-table-wrap" tabIndex={0} role="region" aria-label="Leaderboard table (scrolls sideways)">
                <table className="community-table">
                  <thead>
                    <tr>
                      <th scope="col" className="is-number">Rank</th>
                      <th scope="col">Member</th>
                      <th scope="col">Track</th>
                      <th scope="col" className="is-number">Points</th>
                      <th scope="col">Change</th>
                      <th scope="col">Plan</th>
                      <th scope="col">Account</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.entries.map((entry) => {
                      const move = change(entry);
                      return (
                        <tr key={entry.userId}>
                          <td className="is-number"><strong>#{entry.rank}</strong></td>
                          <th scope="row">
                            <span className="cam-member-name">
                              <strong>{entry.name}{entry.username ? <small> @{entry.username}</small> : null}</strong>
                              <small>{entry.email}</small>
                            </span>
                          </th>
                          <td>{entry.category || "—"}</td>
                          <td className="is-number">{numberFormat.format(entry.points)}</td>
                          <td><span className={`community-tag tag-${move.tone}`}>{move.label}</span></td>
                          <td>{entry.premium ? <span className="community-tag tag-purple">Premium</span> : "Free"}</td>
                          <td>{entry.status === "active" ? "Active" : <span className="community-tag tag-red">{entry.status === "suspended" ? "Suspended" : entry.status}</span>}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <div className="community-list-footer community-leaderboard-footer">
              <p>{data.pagination.total === 0 ? "Nothing to show" : `Showing ${(data.pagination.page - 1) * pageSize + 1}–${Math.min(data.pagination.page * pageSize, data.pagination.total)} of ${numberFormat.format(data.pagination.total)}`}</p>
              <Pager pagination={data.pagination} onPage={(page) => update({ page })} label="Leaderboard pages" />
            </div>
          </section>
        </>
      )}
      <Toast message={toast?.message} type={toast?.type} onClose={closeToast} />
    </section>
  );
}
