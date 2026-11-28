import { Menu, ExternalLink, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import NotificationBell from "./NotificationBell";
import ThemeToggle from "../../features/theme/ThemeToggle";

export default function AdminHeader({
  title = "Admin dashboard",
  section = null,
  onMenuClick,
  menuButtonRef,
  menuOpen,
  user,
}) {
  const initials = (user?.name || user?.email || "Admin")
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <header className="admin-header sticky top-0 z-30 flex h-[76px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
      <div className="admin-header-title flex items-center gap-3">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onMenuClick}
          aria-label="Open admin navigation"
          aria-controls="admin-navigation"
          aria-expanded={menuOpen}
          className="admin-menu-button lg:hidden"
        >
          <Menu size={20} aria-hidden="true" />
        </button>

        <div className="min-w-0">
          <p className="admin-header-context">
            CODERISE ACADEMY <span>/</span> ADMIN
            {section && <> <span>/</span> {section.toUpperCase()}</>}
          </p>
          <p className="admin-header-heading m-0 truncate">{title}</p>
        </div>
      </div>

      <div className="admin-header-actions flex shrink-0 items-center gap-2 sm:gap-3">
        <ThemeToggle />
        <NotificationBell to="/admin/notifications" />
        <div className="admin-user-chip" title={user?.email || user?.name || "Administrator"}>
          <span className="admin-user-avatar" aria-hidden="true"><ShieldCheck size={16} /></span>
          <span className="hidden max-w-36 truncate sm:block">{user?.name || "Instructor"}</span>
          <span className="admin-user-initials sm:hidden">{initials}</span>
        </div>
        <Link to="/" className="admin-site-link">
          <ExternalLink size={16} aria-hidden="true" />
          <span className="hidden sm:inline">View website</span>
        </Link>
      </div>
    </header>
  );
}
