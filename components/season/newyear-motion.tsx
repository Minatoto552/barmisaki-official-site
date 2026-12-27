'use client';
import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

// Scroll scenes of the New Year home page (GSAP ScrollTrigger, smooth wheel scrolling by Lenis).
// It only ever moves things that are already visible, so if it does not run, nothing is missing from the page.
export function NewYearMotion() {
  useEffect(() => {
    if (document.documentElement.dataset.season !== 'newyear' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({ duration: 1.1, prevent: (node) => node.classList?.contains('nd-backdrop') || document.body.style.overflow === 'hidden' });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Links to a place on this page glide there, stopping under the sticky header.
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.<HTMLAnchorElement>('a[href*="#"]');
      if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || link.pathname !== location.pathname) return;
      const target = link.hash.length > 1 && document.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      history.pushState(null, '', link.hash);
      lenis.scrollTo(target, { offset: -(document.querySelector('.sx-header')?.getBoundingClientRect().bottom ?? 0) });
    };
    document.addEventListener('click', onClick);

    const context = gsap.context(() => {
      // 1. The table stays while the cast visual slides up over it, sinking back a little.
      gsap.timeline({ scrollTrigger: { trigger: '.ny-open', start: 'top top', end: 'bottom top', scrub: true } })
        .to('.ny-open-photo img', { scale: 1.12, yPercent: 4, ease: 'none' }, 0)
        .to('.ny-open-text', { yPercent: -18, autoAlpha: 0, ease: 'none', duration: .35 }, 0);
      // 2. Members stand at two heights that pass each other.
      gsap.fromTo('.hl-strip-track > li:nth-child(even) > *', { y: 70 }, { y: 0, ease: 'none', scrollTrigger: { trigger: '.hl-cast', start: 'top bottom', end: 'bottom bottom', scrub: true } });
      // 3. The line before the fortune slips is written letter by letter.
      gsap.fromTo('.ny-line i', { opacity: .14 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.ny-line', start: 'top 82%', end: 'top 38%', scrub: true } });
      gsap.fromTo('.ny-box', { y: 120, rotate: -7 }, { y: 0, rotate: 0, ease: 'none', scrollTrigger: { trigger: '.ny-stage', start: 'top bottom', end: 'center 60%', scrub: true } });
      // 4. First sunrise over the footer.
      gsap.fromTo('.ny-sunrise img', { yPercent: -9 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.ny-sunrise', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    });
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts?.ready.then(refresh);
    return () => {
      window.removeEventListener('load', refresh);
      document.removeEventListener('click', onClick);
      context.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);
  return null;
}
