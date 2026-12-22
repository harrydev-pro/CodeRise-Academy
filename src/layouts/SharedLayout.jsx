import { useAuth } from "../hooks/useAuth";
import PublicLayout from "./PublicLayout";
import { StudentShell } from "./StudentLayout";

// Pages that both visitors and students use (programs, applying, video courses, checkout,
// payment return). Signed-in students see them inside their dashboard, so they never leave it;
// everyone else (visitors, admins) sees the public website version. The URLs are the same.
// While the sign-in check is still running the public version shows, so visitors never wait.
export default function SharedLayout() {
  const { user, loading } = useAuth();
  const inDashboard = !loading && user?.role === "student";

  return inDashboard ? <StudentShell /> : <PublicLayout />;
}
