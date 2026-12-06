import { useEffect, useRef } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { Settings, X, LogOut } from "lucide-react";

import { adminCommunityNavigation, adminNavigation } from "../../config/navigation";
import { useAuth } from "../../hooks/useAuth";
import { judgeCanOpen, JUDGE_HOME_PATH } from "../../utils/roles";

export default function AdminSidebar({
  open = false,
  onClose,
  judge = false,
}) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const firstNavigationLink = useRef(null);

  useEffect(() => {
    if (open) firstNavigationLink.current?.focus();
  }, [open]);

  async function handleLogout() {
    await logout();
    navigate("/", { replace: true });
  }

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close admin navigation"
          className="admin-sidebar-backdrop fixed inset-0 z-40 bg-gray-950/50 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        id="admin-navigation"
        className={[
          "admin-sidebar app-sidebar fixed inset-y-0 left-0 z-50 flex w-64 max-w-[calc(100vw-3rem)] flex-col text-white",
          "lg:translate-x-0",
          open ? "translate-x-0 visible" : "-translate-x-full invisible lg:visible",
        ].join(" ")}
        onKeyDown={(event) => {
          if (open && event.key === "Escape") {
            event.preventDefault();
            onClose();
          }
        }}
      >
        <div className="admin-sidebar-head flex h-[76px] items-center justify-between border-b border-white/10 px-4">
          <Link to={judge ? JUDGE_HOME_PATH : "/admin"} className="admin-sidebar-brand flex items-center gap-3">
            <div className="admin-sidebar-mark">
              <Settings size={18} aria-hidden="true" />
            </div>

            <div>
              <p className="m-0 text-[0.95rem] font-bold leading-tight">CodeRise</p>
              <p className="admin-sidebar-sub m-0 text-[11px] font-semibold uppercase tracking-[0.08em]">
                Administration
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin sidebar"
            className="admin-sidebar-close lg:hidden"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Admin navigation" className="admin-sidebar-nav flex-1 overflow-y-auto overscroll-contain px-3 py-4">
          {!judge && adminNavigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                ref={item.path === "/admin" ? firstNavigationLink : undefined}
                to={item.path}
                end={item.path === "/admin"}
                onClick={onClose}
                className={({ isActive }) =>
                  [
                    "admin-nav-link flex items-center gap-3 whitespace-nowrap font-medium",
                    isActive
                      ? "admin-nav-link-active text-white"
                      : "text-gray-300 hover:bg-white/10 hover:text-white",
                  ].join(" ")
                }
              >
                <Icon size={18} className="shrink-0" aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}

          <div className="admin-nav-group" role="group" aria-labelledby="admin-community-heading">
            <p id="admin-community-heading" className="admin-nav-group-title">
              {judge ? "Judging" : <>Community <span className="admin-nav-new">New</span></>}
            </p>
            {(judge ? adminCommunityNavigation.filter((item) => judgeCanOpen(item.path)) : adminCommunityNavigation).map((item, index) => (
              <NavLink
                key={item.path}
                ref={judge && index === 0 ? firstNavigationLink : undefined}
                to={item.path}
                end={item.path === "/admin/community"}
                onClick={onClose}
                className={({ isActive }) =>
                  [
                    "admin-nav-link admin-nav-sublink flex items-center whitespace-nowrap font-medium",
                    isActive
                      ? "admin-nav-link-active text-white"
                      : "text-gray-300 hover:bg-white/10 hover:text-white",
                  ].join(" ")
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="admin-nav-link admin-signout flex w-full items-center gap-3 font-medium text-gray-300 hover:bg-white/10 hover:text-white"
          >
            <LogOut size={18} aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
