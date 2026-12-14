import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import BrandMark from "../common/BrandMark";
import { SHOW_INSTALL_EVENT } from "./PWAInstallPrompt";

export default function PublicFooter() {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 md:py-16 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-2">
          <Link to="/" className="inline-flex items-center gap-3">
            <BrandMark size={40} />

            <div>
              <p className="text-lg font-extrabold">CodeRise Academy</p>
              <p className="mt-0.5 text-xs text-gray-400">
                Learn. Build. Grow.
              </p>
            </div>
          </Link>

          <p className="mt-5 max-w-md text-sm leading-7 text-gray-400">
            Empowering learners with practical digital skills,
            technology education, and opportunities to build
            meaningful projects.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-wide text-white">Explore</h3>

          <div className="mt-3 flex flex-col items-start text-sm text-gray-400">
            <Link className="inline-flex min-h-11 items-center transition-colors duration-150 hover:text-white md:min-h-9" to="/about">
              About us
            </Link>

            <Link className="inline-flex min-h-11 items-center transition-colors duration-150 hover:text-white md:min-h-9" to="/programs">
              Academy programs
            </Link>

            <Link className="inline-flex min-h-11 items-center transition-colors duration-150 hover:text-white md:min-h-9" to="/verify-certificate">
              Check a certificate
            </Link>

            <Link className="inline-flex min-h-11 items-center transition-colors duration-150 hover:text-white md:min-h-9" to="/tour">
              Site tour
            </Link>

            <button type="button" className="inline-flex min-h-11 items-center transition-colors duration-150 hover:text-white md:min-h-9" onClick={() => window.dispatchEvent(new Event(SHOW_INSTALL_EVENT))}>
              Install the app
            </button>

            {!isAuthenticated && (
              <Link className="inline-flex min-h-11 items-center transition-colors duration-150 hover:text-white md:min-h-9" to="/register">
                Create an account
              </Link>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-wide text-white">Get in touch</h3>

          <div className="mt-3 flex flex-col items-start text-sm text-gray-400">
            <Link
              className="inline-flex min-h-11 items-center gap-2 transition-colors duration-150 hover:text-white md:min-h-9"
              to="/contact"
            >
              Contact us
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>

            <Link className="inline-flex min-h-11 items-center transition-colors duration-150 hover:text-white md:min-h-9" to="/programs">
              Program enquiries
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-gray-400 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>
            © {new Date().getFullYear()} CodeRise Academy.
            All rights reserved.
          </p>

          <p>Learn. Build. Grow.</p>
        </div>
      </div>
    </footer>
  );
}