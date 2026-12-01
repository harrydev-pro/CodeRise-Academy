import { useEffect, useState } from "react";

// Server time minus this browser's time, so countdowns are right even when the device clock is off.
// The skew is measured once (on the first response); later reloads have the same skew.
export function useClockOffset(serverNow) {
  const [offset] = useState(() => {
    const server = serverNow ? new Date(serverNow).getTime() : NaN;
    return Number.isFinite(server) ? server - Date.now() : 0;
  });
  return offset;
}
function useTick(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), ms);
    return () => window.clearInterval(id);
  }, [ms]);
  return now;
}

// The timer as it stands right now: a running countdown that just reached zero becomes "locked"
// (and a finished lock becomes "can_restart") without a page reload.
export function useLiveTimer(timer, serverNow) {
  const offset = useClockOffset(serverNow);
  const now = useTick() + offset;
  if (!timer) return null;
  const due = timer.dueAt ? new Date(timer.dueAt).getTime() : null;
  const until = timer.lockedUntil ? new Date(timer.lockedUntil).getTime() : due ? due + 14 * 86400000 : null;
  let { state } = timer;
  if (state === "running" && due && now > due && !timer.corrections) state = now < until ? "locked" : "can_restart";
  if (state === "locked" && until && now >= until) state = "can_restart";
  return { ...timer, state, lockedUntil: state === "locked" || state === "can_restart" ? new Date(until).toISOString() : timer.lockedUntil, offset };
}

