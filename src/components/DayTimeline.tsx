import { minutesToTime, type AvailabilityResult, type Booking } from '@/lib/bookingRules';

export function DayTimeline({
  bookings,
  currentTime,
  checkStart,
  checkEnd,
  checkResult,
}: {
  bookings: Booking[];
  currentTime: number;
  checkStart: number | null;
  checkEnd: number | null;
  checkResult: AvailabilityResult['status'] | null;
}) {
  const DAY_START = 7 * 60;  // 07:00
  const DAY_END = 22 * 60;   // 22:00
  const hasCheckedInterval = checkStart !== null && checkEnd !== null && checkResult !== null;
  const displayStart = hasCheckedInterval
    ? Math.min(DAY_START, Math.floor(checkStart / 60) * 60)
    : DAY_START;
  const displayEnd = hasCheckedInterval
    ? Math.max(DAY_END, Math.ceil(checkEnd / 60) * 60)
    : DAY_END;
  const SPAN = displayEnd - displayStart;

  const toPercent = (m: number) => Math.max(0, Math.min(100, ((m - displayStart) / SPAN) * 100));

  const labelTransform = (m: number) => {
    const pct = toPercent(m);
    if (pct <= 0) return '';
    if (pct >= 100) return '-translate-x-full';
    return '-translate-x-1/2';
  };

  const hourMarkers: number[] = [];
  for (let h = displayStart / 60; h <= displayEnd / 60; h++) hourMarkers.push(h * 60);

  return (
    <div className="relative overflow-hidden">
      {/* Hour labels */}
      <div className="relative mb-2 h-5">
        {hourMarkers.filter((_, i) => i % 2 === 0).map(m => (
          <span
            key={m}
            className={`absolute font-mono text-[11px] tabular-nums text-stone-500 ${labelTransform(m)}`}
            style={{ left: `${toPercent(m)}%` }}
          >
            {minutesToTime(m)}
          </span>
        ))}
      </div>

      {/* Bar */}
      <div className="relative h-12 overflow-hidden rounded-lg bg-stone-100">
        {/* Existing bookings */}
        {bookings.map((b, i) => (
          <div
            key={i}
            title={`${b.label}: ${minutesToTime(b.start)}–${minutesToTime(b.end)}`}
            className="absolute top-0 h-full overflow-hidden rounded-sm bg-blue-500/80"
            style={{
              left: `${toPercent(b.start)}%`,
              width: `${toPercent(b.end) - toPercent(b.start)}%`,
            }}
          />
        ))}

        {/* Checked interval */}
        {checkStart !== null && checkEnd !== null && checkResult && (
          <div
            className={`absolute top-0 h-full opacity-90 ${checkResult === 'available' ? 'bg-emerald-500' : 'bg-red-500'}`}
            style={{
              left: `${toPercent(checkStart)}%`,
              width: `${toPercent(checkEnd) - toPercent(checkStart)}%`,
            }}
          />
        )}

        {/* Current time line */}
        {currentTime >= displayStart && currentTime <= displayEnd && (
          <div
            className="absolute top-0 z-10 h-full w-0.5 bg-amber-600"
            style={{ left: `${toPercent(currentTime)}%` }}
          />
        )}
      </div>

      {/* Bottom labels */}
      <div className="relative mt-2 h-5">
        {hourMarkers.filter((_, i) => i % 2 === 1).map(m => (
          <span
            key={m}
            className={`absolute font-mono text-[11px] tabular-nums text-stone-500 ${labelTransform(m)}`}
            style={{ left: `${toPercent(m)}%` }}
          >
            {minutesToTime(m)}
          </span>
        ))}
      </div>
    </div>
  );
}
