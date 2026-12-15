import { useClock } from "../hooks/useClock.js";
import { formatDate, formatTime } from "../utils/format.js";

export default function Clock() {
  const now = useClock(1000);

  return (
    <time
      className="taskbar__clock"
      dateTime={now.toISOString()}
      aria-label={"Current time " + formatTime(now) + ", " + formatDate(now)}
    >
      <span className="taskbar__time">{formatTime(now)}</span>
      <span className="taskbar__date">{formatDate(now)}</span>
    </time>
  );
}
