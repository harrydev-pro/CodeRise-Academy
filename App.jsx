import { Suspense } from "react";
import Loader from "./src/components/common/Loader";
import AppRoutes from "./src/app/routes";
import AppErrorBoundary from "./src/AppErrorBoundary";
import SessionExpiredRedirect from "./src/components/layout/SessionExpiredRedirect";
import RouteMeta from "./src/components/layout/RouteMeta";

export default function App() {
  return (
    <AppErrorBoundary>
      <RouteMeta />
      <Suspense fallback={<Loader fullScreen />}>
        <AppRoutes />
      </Suspense>
      <SessionExpiredRedirect />
    </AppErrorBoundary>
  );
}
