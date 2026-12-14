import { useEffect, useRef, useState } from "react";
import { Captions, Clock, Play } from "lucide-react";

import "../../styles/site-tour.css";

// The site-tour video lives on the website itself (public/videos), not on YouTube.
const TOUR_VIDEO = {
  src: "/videos/coderise-site-tour.mp4",
  captions: "/videos/coderise-site-tour.en.vtt",
  title: "How to use CodeRise",
  length: "6 min",
};

// Shows a cover first, so the video (about 34 MB) only downloads when someone presses play.
export default function SiteTourVideo({ title = TOUR_VIDEO.title, subtitle = "A quick tour of learning, projects, teams, hackathons, competitions and Premium." }) {
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    if (!playing) return;
    const video = videoRef.current;
    video?.focus();
    video?.play().catch(() => { /* the browser blocked autoplay: the controls are there to press play */ });
  }, [playing]);

  return (
    <div className="tour-player">
      {playing ? (
        <video
          ref={videoRef}
          className="tour-video"
          controls
          playsInline
          preload="auto"
          controlsList="nodownload"
          aria-label={`${title} (video)`}
        >
          <source src={TOUR_VIDEO.src} type="video/mp4" />
          <track kind="captions" src={TOUR_VIDEO.captions} srcLang="en" label="English" />
          Your browser cannot play this video.
        </video>
      ) : (
        <button type="button" className="tour-cover" onClick={() => setPlaying(true)} aria-label={`Play the video: ${title}, ${TOUR_VIDEO.length}`}>
          <span className="tour-cover-brand">CodeRise <span>Academy</span></span>
          <span className="tour-cover-play" aria-hidden="true"><Play size={34} fill="currentColor" /></span>
          <span className="tour-cover-text">
            <strong>{title}</strong>
            <span>{subtitle}</span>
          </span>
          <span className="tour-cover-meta" aria-hidden="true">
            <span><Clock size={14} /> {TOUR_VIDEO.length}</span>
            <span><Captions size={14} /> Captions</span>
          </span>
        </button>
      )}
    </div>
  );
}
