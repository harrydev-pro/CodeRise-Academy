import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import PublicNavbar from "../components/layout/PublicNavbar";
import PublicFooter from "../components/layout/PublicFooter";
import Loader from "../components/common/Loader";
import CookieConsent from "../components/layout/CookieConsent";

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-white">
      <PublicNavbar />

      <main>
        <Suspense fallback={<Loader />}><Outlet /></Suspense>
      </main>

      <PublicFooter />
      <CookieConsent />
    </div>
  );
}
