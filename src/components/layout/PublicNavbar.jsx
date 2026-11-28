import { useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, GraduationCap } from "lucide-react";

import Button from "../common/Button";
import { publicNavigation } from "../../config/navigation";
import { useAuth } from "../../hooks/useAuth";
import { homePathFor } from "../../utils/roles";
import ThemeToggle from "../../features/theme/ThemeToggle";

export default function PublicNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const { isAuthenticated, user } = useAuth();
  const dashboardPath = homePathFor(user);

  return (
    <header
      className="sticky top-0 z-40 border-b border-gray-200 bg-white"
      onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          setMenuOpen(false);
          menuButtonRef.current?.focus();
        }
      }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-6 lg:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-3 rounded-[10px]">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-brand-600 text-white">
            <GraduationCap size={22} aria-hidden="true" />
          </div>

          <div>
            <span className="block text-lg leading-tight font-extrabold tracking-tight text-ink">
              CodeRise
            </span>

            <span className="block text-[11px] leading-tight font-semibold uppercase tracking-[0.18em] text-brand-600">
              Academy
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          {publicNavigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className="public-nav-link text-base font-medium text-gray-600"
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          {isAuthenticated ? (
            <Button as={Link} to={dashboardPath}>
              My Dashboard
            </Button>
          ) : (
            <>
              <Button
                as={NavLink}
                to="/login"
                end
                variant="ghost"
                className="public-navbar-auth-button public-navbar-login"
              >
                Log in
              </Button>

              <Button
                as={Link}
                to="/register"
                className="public-navbar-auth-button"
              >
                Create account
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            ref={menuButtonRef}
            type="button"
            className="grid h-11 w-11 place-items-center rounded-[10px] border border-gray-200 text-gray-700 transition-colors duration-150 hover:bg-gray-100"
            onClick={() => setMenuOpen((value) => !value)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="public-mobile-menu"
          >
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div
        id="public-mobile-menu"
        hidden={!menuOpen}
        className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-gray-200 bg-white px-4 pt-2 pb-5 sm:px-6 lg:hidden"
      >
        <nav className="public-mobile-nav flex flex-col gap-1" aria-label="Main">
          {publicNavigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className="public-nav-link text-base font-medium text-gray-600"
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}

          {isAuthenticated ? (
            <Button
              as={Link}
              to={dashboardPath}
              className="mt-3 w-full"
              onClick={() => setMenuOpen(false)}
            >
              My Dashboard
            </Button>
          ) : (
            <>
              <Button
                as={NavLink}
                to="/login"
                end
                variant="ghost"
                className="public-navbar-auth-button public-navbar-login mt-3 w-full"
                onClick={() => setMenuOpen(false)}
              >
                Log in
              </Button>

              <Button
                as={Link}
                to="/register"
                className="public-navbar-auth-button w-full"
                onClick={() => setMenuOpen(false)}
              >
                Create account
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
