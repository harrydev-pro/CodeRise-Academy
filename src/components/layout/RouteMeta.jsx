import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { getRouteMeta } from "../../config/seo";
import { applyPageMeta } from "../../hooks/usePageMeta";

// Sets each page's title, description, canonical link and robots rule when the route changes.
// A layout effect, so it runs before a detail page's own usePageMeta and never overwrites it.
export default function RouteMeta() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    applyPageMeta(getRouteMeta(pathname));
  }, [pathname]);
  return null;
}
