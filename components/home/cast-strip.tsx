'use client';
import { useRef } from 'react';
import { withBase } from '@/lib/base-path';

export type StripCast = { name: string; list: { pc: string; sp: string } };

// Photo-led horizontal slider: native scrolling with snap, plus arrows that move one photo at a time.
// The photos are the 3:4 list crops (public/cast-list), so every face comes out the same size.
export function CastStrip({ casts }: { casts: StripCast[] }) {
  const track = useRef<HTMLUListElement>(null);
  const move = (step: number) => {
    const el = track.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return;
    const gap = parseFloat(getComputedStyle(el).columnGap || '0');
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: step * (first.offsetWidth + gap), behavior: smooth ? 'smooth' : 'auto' });
  };

  return <div className="hl-strip">
    <ul className="hl-strip-track" ref={track}>
      {casts.map((cast) => <li key={cast.name}>
        <a href={withBase('/cast')}>
          <span className="hl-strip-photo">
            <picture>
              <source media="(max-width: 900px)" srcSet={withBase(cast.list.sp)} />
              <img src={withBase(cast.list.pc)} alt="" loading="lazy" draggable={false} width={600} height={800} />
            </picture>
          </span>
          <span className="hl-strip-name">{cast.name}</span>
        </a>
      </li>)}
    </ul>
    <div className="hl-strip-controls">
      <button type="button" className="sx-arrow" aria-label="前へ" onClick={() => move(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
      <button type="button" className="sx-arrow" aria-label="次へ" onClick={() => move(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
    </div>
  </div>;
}
