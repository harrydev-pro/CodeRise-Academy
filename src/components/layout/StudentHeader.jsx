import { Menu } from "lucide-react";
import NotificationBell from "./NotificationBell";
import ThemeToggle from "../../features/theme/ThemeToggle";

export default function StudentHeader({
  onMenuClick,
  menuButtonRef,
  menuOpen,
}) {
  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between gap-4 border-b border-gray-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          aria-controls="student-navigation"
          aria-expanded={menuOpen}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-gray-600 transition-colors hover:bg-gray-100 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 lg:hidden"
        >
          <Menu size={22} aria-hidden="true" />
        </button>

        <p className="hidden text-sm font-semibold text-ink md:block">Student portal</p>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle />
        <NotificationBell to="/notifications" />
      </div>
    </header>
  );
}
