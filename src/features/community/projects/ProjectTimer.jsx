import { Hourglass, Lock, RotateCcw, Timer } from "lucide-react";

import Countdown from "../Countdown";
import { formatDeadline } from "./projectHelpers";

const shift = (iso, offset) => new Date(new Date(iso).getTime() - offset).toISOString();

// Countdown card for one project: time left, the 2-week lock after a missed countdown, or a fresh start.
export default function ProjectTimer({ timer, compact = false }) {
  if (!timer || timer.state === "submitted") return null;
  const { state, offset = 0 } = timer;

  if (state === "not_started") {
    return (
      <div className={`cmp-timer is-idle${compact ? " is-compact" : ""}`}>
        <Timer size={18} aria-hidden="true" />
        <p>You will have <strong>{timer.durationLabel}</strong> to submit once you press Start. If time runs out, the project locks for 2 weeks.</p>
      </div>
    );
  }

  if (state === "running") {
    if (!timer.dueAt) return null;
    return (
      <div className={`cmp-timer is-running${compact ? " is-compact" : ""}`}>
        <div className="cmp-timer-head">
          <Hourglass size={18} aria-hidden="true" />
          <p><strong>Time left to submit</strong><span>Due {formatDeadline(timer.dueAt)}</span></p>
        </div>
        <Countdown target={shift(timer.dueAt, offset)} doneLabel="Time is up" />
      </div>
    );
  }

  if (state === "locked") {
    return (
      <div className={`cmp-timer is-locked${compact ? " is-compact" : ""}`} role="status">
        <div className="cmp-timer-head">
          <Lock size={18} aria-hidden="true" />
          <p>
            <strong>Time is up — this project is locked for you</strong>
            <span>Your countdown ended on {formatDeadline(timer.dueAt)}. It reopens on {formatDeadline(timer.lockedUntil)}, and you will start again from zero.</span>
          </p>
        </div>
        <p className="community-countdown-label">Reopens in</p>
        <Countdown target={shift(timer.lockedUntil, offset)} doneLabel="Open again" />
      </div>
    );
  }

  return (
    <div className={`cmp-timer is-restart${compact ? " is-compact" : ""}`} role="status">
      <div className="cmp-timer-head">
        <RotateCcw size={18} aria-hidden="true" />
        <p>
          <strong>This project is open to you again</strong>
          <span>Your last countdown ended on {formatDeadline(timer.dueAt)}. Start again to get a fresh {timer.durationLabel}; your earlier draft will be cleared.</span>
        </p>
      </div>
    </div>
  );
}
