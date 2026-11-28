import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { Search, UserCheck, UserPlus, Users } from "lucide-react";

import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/feedback/ErrorMessage";
import Toast from "../../components/feedback/Toast";
import AvatarFace from "../../features/community/AvatarFace";
import { getCommunityMembers, setFollowing } from "../../features/community/communityService";
import { FilterChip, NoResults, Pager } from "../../features/community/listControls";
import { readPage, useCommunityList, useDebouncedSearch, useUrlFilters } from "../../features/community/listHooks";

// People: find other students and follow them. /community/people?search=&filter=&page=
const FILTERS = [
  { value: "all", label: "Everyone" },
  { value: "following", label: "Following" },
  { value: "followers", label: "Followers" },
];
const numberFormat = new Intl.NumberFormat("en-NG");

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("") || "?";
}

export default function People() {
  const { params, update, clear } = useUrlFilters({ filter: "all" });
  const filters = { search: params.get("search") ?? "", filter: params.get("filter") ?? "all", page: readPage(params) };
  const { data, error, loading, reload } = useCommunityList(getCommunityMembers, filters);
  const [searchText, setSearchText] = useDebouncedSearch(filters.search, (search) => update({ search }));
  const [follow, setFollow] = useState({}); // username -> { following, followers }
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);

  async function toggle(member) {
    const current = follow[member.username] ?? { following: member.viewerFollowing, followers: member.followers };
    const next = !current.following;
    setBusy(member.username);
    setFollow((state) => ({ ...state, [member.username]: { following: next, followers: current.followers + (next ? 1 : -1) } }));
    try {
      const result = await setFollowing(member.username, next);
      if (typeof result?.followers === "number") {
        setFollow((state) => ({ ...state, [member.username]: { following: next, followers: result.followers } }));
      }
    } catch (followError) {
      setFollow((state) => ({ ...state, [member.username]: current }));
      setToast({ type: "error", message: followError.message || "That didn't work. Please try again." });
    } finally {
      setBusy("");
    }
  }

  const members = data?.members ?? [];
  const total = data?.pagination?.total ?? 0;

  return (
    <div className="community-library">
      <header className="community-page-header">
        <div className="min-w-0">
          <span className="eyebrow">COMMUNITY</span>
          <h1>People</h1>
          <p>Find other CodeRise students, follow them and see what they build.</p>
        </div>
      </header>

      <section className="community-card community-filters" aria-label="Search and filter people">
        <div className="community-filter-row">
          <label className="community-search">
            <span className="sr-only">Search people</span>
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              className="ui-input"
              placeholder="Search by name or @username"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </label>
        </div>
        <div className="community-chips" role="group" aria-label="Show">
          <div className="community-chip-group">
            {FILTERS.map((item) => (
              <FilterChip key={item.value} active={filters.filter === item.value} onClick={() => update({ filter: item.value })}>{item.label}</FilterChip>
            ))}
          </div>
        </div>
        {!loading && !error && <p className="community-result-count" aria-live="polite">{numberFormat.format(total)} {total === 1 ? "person" : "people"}</p>}
      </section>

      {loading && <Loader label="Loading people…" />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && !error && members.length === 0 && (
        filters.search || filters.filter !== "all"
          ? <NoResults onClear={() => { setSearchText(""); clear(); }} noun="people" />
          : (
            <div className="community-card community-empty">
              <span className="community-icon tone-blue"><Users size={22} aria-hidden="true" /></span>
              <h2>No other members yet</h2>
              <p className="muted-text">When other students join the Community they'll appear here.</p>
            </div>
          )
      )}

      {!loading && !error && members.length > 0 && (
        <ul className="community-people cr-stagger">
          {members.map((member, index) => {
            const state = follow[member.username] ?? { following: member.viewerFollowing, followers: member.followers };
            const profilePath = `/community/u/${encodeURIComponent(member.username)}`;
            return (
              <li key={member.username} className="community-card community-person">
                <Link to={profilePath} className="community-person-link">
                  <span className={`community-avatar community-avatar-lg avatar-${index % 4}`} aria-hidden="true">
                    <AvatarFace url={member.avatarUrl} fallback={initials(member.name)} />
                  </span>
                  <span className="community-person-text">
                    <strong>{member.name}</strong>
                    <span>@{member.username}</span>
                    {member.track && <span>{member.track}</span>}
                  </span>
                </Link>
                <p className="community-person-stats">
                  <span><strong>{numberFormat.format(member.points)}</strong> points</span>
                  <span><strong>{numberFormat.format(state.followers)}</strong> {state.followers === 1 ? "follower" : "followers"}</span>
                </p>
                <button
                  type="button"
                  className={`btn btn-sm ${state.following ? "btn-outline" : "btn-primary"}`}
                  aria-pressed={state.following}
                  aria-label={`${state.following ? "Unfollow" : "Follow"} ${member.name}`}
                  disabled={busy === member.username}
                  onClick={() => toggle(member)}
                >
                  {state.following ? <><UserCheck size={16} aria-hidden="true" /> Following</> : <><UserPlus size={16} aria-hidden="true" /> Follow</>}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {data?.pagination && <Pager pagination={data.pagination} onPage={(page) => update({ page })} label="People pages" />}
      <Toast message={toast?.message} type={toast?.type} onClose={closeToast} />
    </div>
  );
}
