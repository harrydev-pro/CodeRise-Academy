import { useEffect, useRef } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { LogOut, X, GraduationCap } from "lucide-react";

import { studentNavigation } from "../../config/navigation";
import { useAuth } from "../../hooks/useAuth";

export default function StudentSidebar({
  open = false,
  onClose,
}) {
  const { user, logout } = useAuth();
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
          aria-label="Close navigation"
          className="student-nav-overlay fixed inset-0 z-40 bg-gray-950/50 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        id="student-navigation"
        className={[
          "app-sidebar fixed inset-y-0 left-0 z-50 flex w-72 max-w-[calc(100vw-3rem)] flex-col border-r border-gray-200 bg-white",
          "transition-[transform,visibility] duration-200 ease-out motion-reduce:transition-none lg:translate-x-0",
          open ? "translate-x-0 visible" : "-translate-x-full invisible lg:visible",
        ].join(" ")}
        onKeyDown={(event) => {
          if (open && event.key === "Escape") {
            event.preventDefault();
            onClose();
          }
        }}
      >
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-gray-200 px-4">
          <Link to="/" className="flex min-h-11 items-center gap-3 rounded-lg px-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600">
            <div className="rounded-lg bg-brand-600 p-2 text-white">
              <GraduationCap size={20} aria-hidden="true" />
            </div>

            <div>
              <p className="font-extrabold leading-tight text-ink">
                CodeRise
              </p>

              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                Student portal
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 lg:hidden"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="shrink-0 border-b border-gray-200 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-100 font-bold text-brand-700">
              {user?.avatar_url
                ? <img src={user.avatar_url} alt="" className="h-full w-full object-cover" />
                : user?.fullName?.charAt(0)?.toUpperCase() ?? "S"}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">
                {user?.fullName ?? "Student"}
              </p>

              <p className="truncate text-xs text-gray-500">
                {user?.email ?? ""}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto overscroll-contain px-3 py-4" aria-label="Student">
          {studentNavigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                ref={item.path === "/dashboard" ? firstNavigationLink : undefined}
                to={item.path}
                end={item.path === "/dashboard"}
                onClick={onClose}
                className={({ isActive }) =>
                  [
                    "flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-[15px] font-medium transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600",
                    isActive
                      ? "bg-brand-50 font-semibold text-brand-700"
                      : "text-gray-600 hover:bg-gray-100 hover:text-ink",
                  ].join(" ")
                }
              >
                <Icon size={19} className="shrink-0" aria-hidden="true" />
                <span className="min-w-0 truncate">{item.label}</span>
                {item.badge && (
                  <span className="ml-auto shrink-0 rounded border border-gray-200 px-1.5 py-0.5 text-[11px] font-semibold text-gray-600">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="shrink-0 border-t border-gray-200 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-[15px] font-medium text-red-600 transition-colors duration-150 hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          >
            <LogOut size={19} aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}