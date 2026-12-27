'use client';
import { useEffect, useRef } from 'react';

type Bit = { gold: boolean; x: number; y: number; r: number; vx: number; vy: number; phase: number; turn: number; once: boolean };
const EVENT = 'ny-burst';

// A shower of gold leaf and plum petals, for midnight and for a 大吉.
export const burst = (count: number) => window.dispatchEvent(new CustomEvent(EVENT, { detail: count }));

// A few plum petals and flecks of gold leaf drifting down the page. One canvas that never takes clicks; it stops while
// the tab is hidden and does not run with reduced motion or once the season is over.
export function Petals() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context || document.documentElement.dataset.season !== 'newyear' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let width = 0, height = 0, frame = 0, last = 0;
    let bits: Bit[] = [];
    const make = (y: number, once = false): Bit => ({
      gold: Math.random() < (once ? .6 : .4), once,
      x: Math.random() * width, y, r: 4 + Math.random() * 4,
      vx: 6 + Math.random() * 14, vy: (once ? 90 : 20) + Math.random() * (once ? 120 : 22),
      phase: Math.random() * 6.3, turn: .6 + Math.random() * 1.4,
    });
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth; height = window.innerHeight;
      element.width = width * ratio; element.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const draw = (time: number) => {
      const step = Math.min((time - (last || time)) / 1000, .05);
      last = time;
      context.clearRect(0, 0, width, height);
      bits = bits.filter((bit) => !(bit.once && (bit.y > height + 20 || bit.x > width + 20)));
      for (const bit of bits) {
        bit.phase += step * bit.turn;
        bit.y += bit.vy * step; bit.x += (bit.vx + Math.sin(bit.phase) * 22) * step;
        if (bit.y > height + 20 || bit.x > width + 20) Object.assign(bit, make(-20));
        const flip = Math.cos(bit.phase * 1.7);
        context.save();
        context.translate(bit.x, bit.y); context.rotate(bit.phase); context.scale(1, Math.abs(flip) * .8 + .2);
        context.beginPath();
        if (bit.gold) {
          context.fillStyle = flip > .4 ? '#f3d98f' : '#c79a3b';
          context.moveTo(-bit.r * .7, -bit.r * .5); context.lineTo(bit.r * .5, -bit.r * .7); context.lineTo(bit.r * .8, bit.r * .4); context.lineTo(-bit.r * .4, bit.r * .6);
        } else {
          context.fillStyle = flip > 0 ? '#e9838a' : '#d8636c';
          context.moveTo(0, bit.r); context.bezierCurveTo(-bit.r * 1.3, bit.r * .2, -bit.r * .9, -bit.r, 0, -bit.r * .8); context.bezierCurveTo(bit.r * .9, -bit.r, bit.r * 1.3, bit.r * .2, 0, bit.r);
        }
        context.fill(); context.restore();
      }
      frame = requestAnimationFrame(draw);
    };
    const onBurst = (event: Event) => { for (let i = 0; i < (event as CustomEvent<number>).detail; i++) bits.push(make(-20 - Math.random() * height * .6, true)); };
    const onVisibility = () => { cancelAnimationFrame(frame); if (!document.hidden) { last = 0; frame = requestAnimationFrame(draw); } };

    resize();
    bits = Array.from({ length: width < 700 ? 5 : 9 }, () => make(Math.random() * height));
    frame = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    window.addEventListener(EVENT, onBurst);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener(EVENT, onBurst);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
  return <canvas ref={canvas} className="ny-petals" aria-hidden="true" />;
}
