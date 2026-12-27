'use client';
import { useEffect } from 'react';

// Site-wide motion: blocks rise into place as they come into view (siblings one after another), section titles
// draw their red line, the header gets a shadow once the page scrolls, and a thin red line under the header shows
// how far down the page you are. Nothing is hidden until this has run, and nothing moves with reduced motion.
const TARGETS = [
  '.sx-h2', '.sx-h3',
  '.hl-about-item > p', '.hl-facts > div', '.hl-steps > li', '.hl-rules > li', '.hl-table > div', '.hl-store-frame',
  '.hl-strip-track > li', '.hl-news-list > li',
  '.hl-menu-col', '.hl-menu-colors > li', '.hl-menu-list > li',
  '.hl-misaki-text > p', '.hl-misaki-film',
  '.cd-grid > li', '.mn-grid > li', '.mn-guide', '.mn-block-head', '.ns-list > li',
  '.sx-footer > *',
].join(',');
const STEP_MS = 70;
const MAX_STEPS = 8;

export function SiteMotion() {
  useEffect(() => {
    const root = document.documentElement;
    const header = document.querySelector<HTMLElement>('.sx-header');

    // Header shadow and the reading-progress line run even with reduced motion (they do not animate).
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const max = root.scrollHeight - window.innerHeight;
        root.style.setProperty('--sx-progress', String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
        // At the very bottom, whatever is left (the last lines of the footer) shows as well.
        if (max - window.scrollY < 4) document.querySelectorAll('[data-mo]:not(.is-in)').forEach((element) => element.classList.add('is-in'));
        if (header) header.toggleAttribute('data-scrolled', window.scrollY > 8);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) return () => window.removeEventListener('scroll', onScroll);

    const reveal = (element: Element) => { element.classList.add('is-in'); observer.unobserve(element); };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        // A horizontal strip shows all its cards together, so the ones still off to the side are not blank later.
        const strip = entry.target.parentElement?.matches('.hl-strip-track') ? entry.target.parentElement : null;
        if (strip) Array.from(strip.children).forEach(reveal);
        else reveal(entry.target);
      }
    }, { threshold: 0.08 });

    const register = () => {
      document.querySelectorAll<HTMLElement>(TARGETS).forEach((element) => {
        if (element.hasAttribute('data-mo')) return;
        element.setAttribute('data-mo', '');
        const siblings = element.parentElement ? Array.from(element.parentElement.children).filter((child) => child.matches(TARGETS)) : [element];
        element.style.setProperty('--mo-d', `${Math.min(siblings.indexOf(element), MAX_STEPS) * STEP_MS}ms`);
        observer.observe(element);
      });
    };
    register();
    root.classList.add('mo-on');

    // Lists that change later (cast filters, "show more" on notices) get the same entrance.
    let pending = 0;
    const mutations = new MutationObserver(() => {
      if (pending) return;
      pending = requestAnimationFrame(() => { pending = 0; register(); });
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
      mutations.disconnect();
      root.classList.remove('mo-on');
      // Let the next run (React runs effects twice in development) register whatever has not shown yet.
      document.querySelectorAll('[data-mo]:not(.is-in)').forEach((element) => element.removeAttribute('data-mo'));
    };
  }, []);
  return null;
}
