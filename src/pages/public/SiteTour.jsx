import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import Button from "../../components/common/Button";
import SiteTourVideo from "../../features/tour/SiteTourVideo";
import { useAuth } from "../../hooks/useAuth";

const CHAPTERS = [
  "Your dashboard and profile",
  "Free learning, video courses and programs",
  "Projects with a countdown",
  "Team collaborations",
  "Hackathons (always free)",
  "Competitions and prizes",
  "Points, badges, certificates and the leaderboard",
  "Premium",
];

// Public page /tour: the site-tour video, easy to share on social media.
export default function SiteTour() {
  const { isAuthenticated } = useAuth();
  return (
    <section className="section-padding tour-page">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">SITE TOUR</span>
          <h1>How to use CodeRise</h1>
          <p>A 6-minute tour of everything on CodeRise Academy, from your first lesson to your first hackathon win.</p>
        </div>
        <SiteTourVideo />
        <div className="tour-page-below">
          <div>
            <h2>In this video</h2>
            <ol className="tour-chapters">
              {CHAPTERS.map((chapter) => <li key={chapter}>{chapter}</li>)}
            </ol>
          </div>
          <div className="tour-page-cta">
            {isAuthenticated ? (
              <Button as={Link} to="/community/hackathons">Find the next hackathon <ArrowRight size={18} /></Button>
            ) : (
              <Button as={Link} to="/register">Sign up free <ArrowRight size={18} /></Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
