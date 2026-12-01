'use client';
import { useEffect } from 'react';
import { useAutoLoop, useSwipe } from './use-auto-loop';
import { LoopControls } from './loop-controls';
import { withBase, withBaseSet } from '@/lib/base-path';

// Where the point between the eyes lands in the frame (x, y as fractions) and how far to zoom
// (1 = the image is exactly as wide as the frame). Set separately for PC and phone.
type Crop = { x: number; y: number; z: number };
export type HeroSlide = {
  name: string;     // '' when the person is not named on the slide
  src: string;      // 1600w
  small: string;    // 900w
  ratio?: number;   // image height / width (default 16:9 portrait, 1.7778); landscape photos are 0.5625
  face: { x: number; y: number }; // point between the eyes, as a fraction of the image
  tint: string;     // pale ground behind / beside the photo
  pc: Crop;
  sp: Crop;
};

// Cast visual: plays on its own (about 5 s per slide) and loops from the last slide to the first.
// It never reacts to the wheel or to vertical swipes, so the page scrolls as usual; arrows, indicators,
// a pause button and horizontal swipes move it by hand.
export function HeroSlider({ slides, interval = 5000, aside }: { slides: HeroSlide[]; interval?: number; aside?: React.ReactNode }) {
  const count = slides.length;
  const { index, previous, paused, go } = useAutoLoop(count, interval);
  const swipe = useSwipe((step) => go(index + step));

  // Fetch the next photo ahead of time so it is ready when it fades in.
  useEffect(() => {
    if (!count) return;
    const next = slides[(index + 1) % count];
    const img = new Image();
    img.src = window.matchMedia('(min-width: 901px)').matches || (next.ratio ?? 16 / 9) < 1 ? withBase(next.src) : withBase(next.small);
  }, [index, count, slides]);

  const active = slides[index];
  if (!active) return null;
  return <section className="hl-hero" aria-roledescription="carousel" aria-label="キャスト" style={{ '--tint': active.tint } as React.CSSProperties}>
    <div className="hl-hero-stage" {...swipe}>
      {slides.map((slide, i) => <figure
        key={slide.src}
        className="hl-hero-slide"
        aria-hidden={i !== index}
        data-state={i === index ? 'on' : i === previous ? 'prev' : 'off'}
        style={{
          '--fx': slide.face.x, '--fy': slide.face.y,
          '--pc-x': slide.pc.x, '--pc-y': slide.pc.y, '--pc-z': slide.pc.z,
          '--sp-x': slide.sp.x, '--sp-y': slide.sp.y, '--sp-z': slide.sp.z,
          '--tint': slide.tint,
          '--r': slide.ratio ?? 16 / 9,
        } as React.CSSProperties}
      >
        <img
          src={withBase(slide.small)}
          srcSet={withBaseSet(`${slide.small} 900w, ${slide.src} 1600w`)}
          sizes={(slide.ratio ?? 16 / 9) < 1 ? '(min-width: 901px) 104vw, 300vw' : '(min-width: 901px) 64vw, 160vw'}
          alt={slide.name || 'BarMisakiのキャスト'}
          draggable={false}
          fetchPriority={i === 0 ? 'high' : 'low'}
          loading={i < 2 ? 'eager' : 'lazy'}
        />
      </figure>)}
    </div>

    <div className="hl-hero-panel">
      {aside}
      <div className="hl-hero-cast">
      <p className="hl-hero-name" aria-live={paused ? 'polite' : 'off'}>{active.name && <span key={active.src}>{active.name}</span>}</p>
      <LoopControls count={count} index={index} onGo={go} labels={slides.map((slide) => slide.name)} what="キャスト" />
      </div>
    </div>
  </section>;
}
