import { useRef, useState, Suspense } from "react";
import { Outlet } from "react-router-dom";
import { Navigate, useLocation } from "react-router-dom";

import StudentSidebar from "../components/layout/StudentSidebar";
import StudentHeader from "../components/layout/StudentHeader";
import { useAuth } from "../hooks/useAuth";
import Loader from "../components/common/Loader";

// The dashboard frame (sidebar, top bar, main area) with no sign-in check of its own.
// StudentLayout guards it; SharedLayout uses it for signed-in students on shared pages.
export function StudentShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const menuButtonRef = useRef(null);

  function closeSidebar() {
    setSidebarOpen(false);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      menuButtonRef.current?.focus();
    }
  }

  return (
    <div className="min-h-screen bg-surface">
      <StudentSidebar
        open={sidebarOpen}
        onClose={closeSidebar}
      />

      <div className="min-h-screen lg:pl-80">
        <StudentHeader
          menuButtonRef={menuButtonRef}
          menuOpen={sidebarOpen}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="student-main mx-auto w-full max-w-[1440px] min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Suspense fallback={<Loader />}><Outlet /></Suspense>
        </main>
      </div>
    </div>
  );
}

export default function StudentLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loader fullScreen />;
  if (!user) return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  if (user.role !== "student") return <Navigate to="/admin" replace />;

  return <StudentShell />;
}
