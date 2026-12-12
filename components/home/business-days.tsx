'use client';
import { useEffect, useState } from 'react';

export type BusinessDay = { id: string; date: string; start: string; end: string; endsNextDay: boolean; store?: string; system?: string; note: string };

// Everything here is decided in Japan time, in the browser, so the panel moves on by itself when a night ends
// or the month changes. A night belongs to the month it opens in, even when it ends after midnight.
const TZ = 'Asia/Tokyo';
const jstDate = (ms: number) => new Date(ms).toLocaleDateString('sv-SE', { timeZone: TZ });
const addDays = (date: string, days: number) => jstDate(Date.parse(`${date}T12:00:00+09:00`) + days * 86400000);
const weekday = (date: string) => new Intl.DateTimeFormat('ja-JP', { weekday: 'short', timeZone: TZ }).format(new Date(`${date}T12:00:00+09:00`));
const startOf = (day: BusinessDay) => Date.parse(`${day.date}T${day.start || '00:00'}:00+09:00`);
// Without an end time, the night counts until the end of its (last) day.
const endOf = (day: BusinessDay) => day.end
  ? Date.parse(`${day.endsNextDay ? addDays(day.date, 1) : day.date}T${day.end}:00+09:00`)
  : Date.parse(`${addDays(day.date, day.endsNextDay ? 2 : 1)}T00:00:00+09:00`);
const endText = (day: BusinessDay) => {
  if (!day.endsNextDay) return day.end;
  const [h, m] = day.end.split(':');
  return Number(h) === 0 ? `24:${m}` : `翌${Number(h)}:${m}`;
};
const timeText = (day: BusinessDay) => (day.start && day.end ? `${day.start} – ${endText(day)}` : day.start ? `${day.start} –` : day.end ? `– ${endText(day)}` : '');
// Store and format, e.g. 「1号店・抽選制」; empty when neither is set.
const labelText = (day: BusinessDay) => [day.store, day.system].filter(Boolean).join('・');
const shortDate = (date: string) => `${Number(date.slice(5, 7))}.${Number(date.slice(8, 10))}`;

type Status = 'done' | 'open' | 'upcoming';
function plan(schedule: BusinessDay[], now: number) {
  const today = jstDate(now);
  const month = today.slice(0, 7);
  const status = (day: BusinessDay): Status => (now >= endOf(day) ? 'done' : now >= startOf(day) ? 'open' : 'upcoming');
  const days = schedule.filter((day) => day.date.startsWith(month)).sort((a, b) => startOf(a) - startOf(b));
  // A night from last month still going on after midnight on the 1st is shown as tonight's.
  const carried = schedule.find((day) => !day.date.startsWith(month) && status(day) === 'open');
  const next = carried ?? days.find((day) => status(day) !== 'done') ?? null;
  return { today, month, days, next, status };
}

export function BusinessDays({ schedule, variant }: { schedule: BusinessDay[]; variant: 'hero' | 'strip' }) {
  // Rendered only in the browser: the static page cannot know today's date.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 30000);
    document.addEventListener('visibilitychange', tick);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', tick); };
  }, []);

  if (now === null) return <section className={`bd is-${variant} is-pending`} aria-hidden="true" />;
  const { today, days, next, status } = plan(schedule, now);
  const tonight = next && (status(next) === 'open' || next.date === today);

  return <section className={`bd is-${variant}`} aria-label="営業日">
    <div className="bd-next">
      <p className="bd-label"><span>NEXT OPEN</span>次回営業日</p>
      {next ? <>
        <p className="bd-date">
          <b>{shortDate(next.date)}</b><span>（{weekday(next.date)}）</span>
          {tonight && <em>本日営業</em>}
        </p>
        {labelText(next) && <p className="bd-kind">{labelText(next)}</p>}
        {timeText(next) && <p className="bd-time">{timeText(next)}</p>}
        {next.note && <p className="bd-note">{next.note}</p>}
      </> : <p className="bd-date is-tbd"><b>未定</b></p>}
    </div>
    <div className="bd-month">
      <p className="bd-label">今月の営業予定</p>
      {days.length ? <ul>
        {days.map((day) => {
          const state = status(day);
          return <li key={day.id} data-date={day.date} className={day === next ? 'is-next' : state === 'done' ? 'is-done' : undefined} aria-current={day === next ? 'date' : undefined}>
            <span className="bd-day">{shortDate(day.date)}<small>（{weekday(day.date)}）</small>{labelText(day) && <span className="bd-day-kind">{labelText(day)}</span>}</span>
            <span className="bd-hours">{state === 'done' ? '終了' : timeText(day)}</span>
          </li>;
        })}
      </ul> : <p className="bd-tbd">未定</p>}
    </div>
  </section>;
}
