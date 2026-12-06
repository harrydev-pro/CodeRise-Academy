import { Navigate, useLocation } from "react-router-dom";

// The old /admin/community/payments page is now the "Community" tab of /admin/payments.
// Keeps any filters (?competition=, ?q=, ?status=) from old links and bookmarks.
export default function CommunityPaymentsRedirect() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  params.set("tab", "community");
  return <Navigate to={`/admin/payments?${params.toString()}`} replace />;
}
