'use client';
import { useAutoLoop, useSwipe } from './use-auto-loop';
import { LoopControls } from './loop-controls';
import { withBase, withBaseSet } from '@/lib/base-path';

export type StorePhoto = { name: string; alt: string; position?: string; src?: string; small?: string };

// Store photos in one fixed landscape frame: about 5 s each, looping; arrows, indicators, pause and horizontal swipe.
export function StoreSlider({ photos, note, interval = 5000 }: { photos: StorePhoto[]; note?: string; interval?: number }) {
  const { index, previous, paused, setPaused, go } = useAutoLoop(photos.length, interval);
  const swipe = useSwipe((step) => go(index + step));

  return <div className="hl-store" aria-roledescription="carousel" aria-label="店内写真">
    <div className="hl-store-frame" {...swipe}>
      {photos.map((photo, i) => <img
        key={photo.name}
        src={withBase(photo.small ?? `/home/${photo.name}-960.webp`)}
        srcSet={photo.src ? undefined : withBaseSet(`/home/${photo.name}-960.webp 960w, /home/${photo.name}-1800.webp 1800w`)}
        sizes="(min-width: 901px) 62vw, 100vw"
        alt={photo.alt}
        aria-hidden={i !== index}
        data-state={i === index ? 'on' : i === previous ? 'prev' : 'off'}
        style={photo.position ? { objectPosition: photo.position } : undefined}
        draggable={false}
      />)}
    </div>
    <div className="hl-store-footer">
      {note && <p className="hl-store-note">{note}</p>}
      <LoopControls count={photos.length} index={index} paused={paused} onGo={go} onPause={setPaused} labels={photos.map((photo) => photo.alt)} what="写真" />
    </div>
  </div>;
}
