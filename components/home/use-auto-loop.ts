'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

// Auto-advancing loop for the home sliders (cast visual and store photos).
//  - Moves on every `interval` ms and wraps from the last slide to the first.
//  - Any manual step restarts the countdown, so the slide never jumps on right after a click.
//  - Stops while the tab is hidden; starts paused for people who ask for reduced motion.
//  - `previous` is the slide that stays visible underneath while the new one fades in (no flash of the ground).
export function useAutoLoop(count: number, interval = 5000) {
  const [index, setIndex] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0); // bumped by manual steps to restart the countdown
  const current = useRef(0);

  const show = useCallback((next: number) => {
    const to = ((next % count) + count) % count;
    if (to === current.current) return;
    setPrevious(current.current);
    current.current = to;
    setIndex(to);
  }, [count]);

  const go = useCallback((next: number) => { show(next); setTick((t) => t + 1); }, [show]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPaused(true);
  }, []);

  useEffect(() => {
    if (paused || count < 2) return;
    let timer = 0;
    const start = () => { window.clearInterval(timer); timer = window.setInterval(() => show(current.current + 1), interval); };
    const onVisibility = () => (document.hidden ? window.clearInterval(timer) : start());
    start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', onVisibility); };
  }, [paused, count, interval, show, tick]);

  return { index, previous, paused, setPaused, go };
}

// Horizontal swipe only: vertical movement is left to the page (the element also uses touch-action: pan-y).
export function useSwipe(onStep: (step: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart: (event: React.TouchEvent) => { const t = event.touches[0]; start.current = { x: t.clientX, y: t.clientY }; },
    onTouchEnd: (event: React.TouchEvent) => {
      const from = start.current;
      start.current = null;
      if (!from) return;
      const t = event.changedTouches[0];
      const dx = t.clientX - from.x;
      const dy = t.clientY - from.y;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) onStep(dx < 0 ? 1 : -1);
    },
  };
}
