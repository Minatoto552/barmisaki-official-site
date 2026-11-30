'use client';
import { withBase } from '@/lib/base-path';

export type StripCast = { name: string; list: { pc: string; sp: string } };

// Photo-led horizontal slider: native scrolling with snap.
// The photos are the 3:4 list crops (public/cast-list), so every face comes out the same size.
export function CastStrip({ casts }: { casts: StripCast[] }) {
  return <div className="hl-strip">
    <ul className="hl-strip-track">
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
  </div>;
}
