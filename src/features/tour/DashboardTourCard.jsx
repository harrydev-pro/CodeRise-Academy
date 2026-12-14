import { useState } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";

import SiteTourVideo from "./SiteTourVideo";

const HIDDEN_KEY = "coderise:tour-card-hidden";

function readHidden() {
  try { return window.localStorage.getItem(HIDDEN_KEY) === "1"; } catch { return false; }
}

// Student dashboard: "New here? Watch the tour", which the student can hide. It stays
// reachable from the footer link and the /tour page.
export default function DashboardTourCard() {
  const [hidden, setHidden] = useState(readHidden);
  if (hidden) return null;

  function hide() {
    try { window.localStorage.setItem(HIDDEN_KEY, "1"); } catch { /* private mode: hide for this visit only */ }
    setHidden(true);
  }

  return (
    <section className="ui-card student-section tour-dashboard" aria-labelledby="tour-dashboard-title">
      <div className="ui-card-header">
        <div>
          <h2 id="tour-dashboard-title">New here? Take the 6-minute tour</h2>
          <p className="muted-text">See where everything is and how to get the most out of CodeRise.</p>
        </div>
        <button type="button" className="tour-hide" onClick={hide} aria-label="Hide the tour video from my dashboard">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <SiteTourVideo />
      <p className="muted-text tour-later">You can watch it again any time from <Link className="text-link" to="/tour">Site tour</Link> at the bottom of every page.</p>
    </section>
  );
}
