'use client';
import { useRef, type PointerEvent } from 'react';
import { withBase } from '@/lib/base-path';

export type StripCast = { name: string; list: { pc: string; sp: string } };

// Touch and trackpad scrolling stay native. Mouse dragging only starts after a small movement.
export function CastStrip({ casts }: { casts: StripCast[] }) {
  const drag = useRef<{ id: number; x: number; scroll: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  function start(event: PointerEvent<HTMLUListElement>) {
    suppressClick.current = false;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, scroll: event.currentTarget.scrollLeft, moved: false };
  }

  function move(event: PointerEvent<HTMLUListElement>) {
    const active = drag.current;
    if (!active || active.id !== event.pointerId) return;
    const offset = event.clientX - active.x;
    if (!active.moved && Math.abs(offset) < 6) return;
    const track = event.currentTarget;
    if (!active.moved) {
      active.moved = true;
      track.setPointerCapture(event.pointerId);
      track.dataset.dragging = 'true';
    }
    track.scrollLeft = active.scroll - offset;
  }

  function finish(event: PointerEvent<HTMLUListElement>) {
    if (drag.current?.id !== event.pointerId) return;
    suppressClick.current = drag.current.moved;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  return <div className="hl-strip">
    <ul className="hl-strip-track"
      onPointerDown={start} onPointerMove={move} onPointerUp={finish}
      onPointerCancel={finish} onLostPointerCapture={finish}
      onPointerLeave={(event) => { if (!drag.current?.moved) finish(event); }}
      onClickCapture={(event) => {
        if (event.detail && suppressClick.current) {
          event.preventDefault();
          suppressClick.current = false;
        }
      }}
    >
      {casts.map((cast) => <li key={cast.name}>
        <a draggable={false} href={withBase('/cast')}>
          <span className="hl-strip-photo">
            <picture>
              <source media="(max-width: 900px)" srcSet={withBase(cast.list.sp)} />
              <img src={withBase(cast.list.pc)} alt="" loading="eager" fetchPriority="low" draggable={false} width={600} height={800} />
            </picture>
          </span>
          <span className="hl-strip-name">{cast.name}</span>
        </a>
      </li>)}
    </ul>
  </div>;
}
