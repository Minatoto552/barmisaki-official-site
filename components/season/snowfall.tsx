'use client';
import { useEffect, useRef } from 'react';

type Flake = { kind: 'dot' | 'crystal' | 'spark'; x: number; y: number; r: number; speed: number; drift: number; phase: number; spin: number; alpha: number };

// Snow over the page for the Christmas season: soft dots, a few six-armed snowflakes and twinkling gold sparkles.
// A single canvas that never takes clicks; it stops while the tab is hidden and does not run at all
// when the visitor prefers reduced motion.
export function Snowfall() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let width = 0, height = 0, frame = 0, last = 0;
    const flakes: Flake[] = [];
    const make = (top: boolean): Flake => {
      const roll = Math.random();
      const kind = roll < 0.12 ? 'crystal' : roll < 0.2 ? 'spark' : 'dot';
      return {
        kind,
        x: Math.random() * width,
        y: top ? -16 : Math.random() * height,
        r: kind === 'crystal' ? 5 + Math.random() * 5 : kind === 'spark' ? 3 + Math.random() * 2.5 : 1.2 + Math.random() * 2.6,
        speed: 16 + Math.random() * 30,
        drift: 10 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.8,
        alpha: 0.6 + Math.random() * 0.4,
      };
    };
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth; height = window.innerHeight;
      element.width = width * ratio; element.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = width < 700 ? 40 : 80;
      while (flakes.length < count) flakes.push(make(false));
      flakes.length = count;
    };

    const drawDot = (f: Flake, x: number) => {
      context.beginPath();
      context.arc(x, f.y, f.r, 0, Math.PI * 2);
      context.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
      context.shadowColor = 'rgba(140, 160, 190, .5)';
      context.shadowBlur = 4;
      context.fill();
    };
    const drawCrystal = (f: Flake, x: number) => {
      context.save();
      context.translate(x, f.y);
      context.rotate(f.phase * f.spin);
      context.strokeStyle = `rgba(255, 255, 255, ${f.alpha})`;
      context.shadowColor = 'rgba(120, 150, 190, .55)';
      context.shadowBlur = 3;
      context.lineWidth = 1.3;
      context.lineCap = 'round';
      context.beginPath();
      for (let i = 0; i < 6; i++) {
        context.rotate(Math.PI / 3);
        context.moveTo(0, 0); context.lineTo(0, -f.r);
        context.moveTo(0, -f.r * 0.55); context.lineTo(-f.r * 0.28, -f.r * 0.8);
        context.moveTo(0, -f.r * 0.55); context.lineTo(f.r * 0.28, -f.r * 0.8);
      }
      context.stroke();
      context.restore();
    };
    const drawSpark = (f: Flake, x: number, time: number) => {
      const twinkle = 0.55 + 0.45 * Math.sin(time / 260 + f.phase * 3);
      const r = f.r * (0.7 + 0.3 * twinkle);
      context.save();
      context.translate(x, f.y);
      context.fillStyle = `rgba(255, 205, 80, ${0.9 * twinkle})`;
      context.shadowColor = 'rgba(255, 190, 60, .7)';
      context.shadowBlur = 6;
      context.beginPath();
      context.moveTo(0, -r * 2);
      context.quadraticCurveTo(r * 0.3, -r * 0.3, r * 2, 0);
      context.quadraticCurveTo(r * 0.3, r * 0.3, 0, r * 2);
      context.quadraticCurveTo(-r * 0.3, r * 0.3, -r * 2, 0);
      context.quadraticCurveTo(-r * 0.3, -r * 0.3, 0, -r * 2);
      context.fill();
      context.restore();
    };

    const draw = (time: number) => {
      const step = Math.min((time - (last || time)) / 1000, 0.05);
      last = time;
      context.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        flake.y += flake.speed * step;
        flake.phase += step * 0.8;
        const x = flake.x + Math.sin(flake.phase) * flake.drift;
        if (flake.y > height + 16) Object.assign(flake, make(true));
        if (flake.kind === 'crystal') drawCrystal(flake, x);
        else if (flake.kind === 'spark') drawSpark(flake, x, time);
        else drawDot(flake, x);
      }
      frame = requestAnimationFrame(draw);
    };
    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) { last = 0; frame = requestAnimationFrame(draw); }
    };

    resize();
    frame = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={canvas} className="xm-snow" aria-hidden="true" />;
}
