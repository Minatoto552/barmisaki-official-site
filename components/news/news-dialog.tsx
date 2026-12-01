'use client';
import { useEffect, useId, useRef } from 'react';
import { NewsBody } from './news-body';
import { newsDate } from '@/components/site/linked-text';
import { withBase } from '@/lib/base-path';

export type NewsItem = {
  id: string;
  title: string;
  date: string;
  publishAt: string;
  category: string;
  content: string;
  images: { src: string; alt: string }[];
  linkUrl: string;
  linkLabel: string;
};

// Published and its time has come (Japan time is part of publishAt).
export const isLive = (item: NewsItem, now = Date.now()) => Date.parse(item.publishAt) <= now;

// The one notice reader used everywhere: opened automatically on a visit, or from the NEWS list.
// Fades in, keeps keyboard focus inside, locks the page behind it, and returns focus when it closes.
export function NewsDialog({ item, label, onClose }: { item: NewsItem; label: string; onClose: () => void }) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const { body, documentElement } = document;
    const gutter = window.innerWidth - documentElement.clientWidth;
    const saved = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    body.style.overflow = 'hidden';
    if (gutter > 0) body.style.paddingRight = `${gutter}px`;
    panel.current?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); onClose(); return; }
      if (event.key !== 'Tab' || !panel.current) return;
      const focusable = [...panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')];
      if (!focusable.length) { event.preventDefault(); return; }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === panel.current)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && active === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      body.style.overflow = saved.overflow;
      body.style.paddingRight = saved.paddingRight;
      opener?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  return <div className="nd-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div ref={panel} className="nd" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
      <button ref={closeButton} type="button" className="nd-close" onClick={onClose} aria-label="お知らせを閉じる">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      <div className="nd-scroll">
        <p className="nd-eyebrow"><span>NEWS</span>{label}</p>
        <p className="nd-meta">
          <time dateTime={item.publishAt}>{newsDate(item.date)}</time>
          <span>{item.category}</span>
        </p>
        <h2 id={titleId} className="nd-title">{item.title}</h2>
        {item.images.length > 0 && <div className="nd-images">
          {item.images.map((image, i) => <img key={`${image.src}-${i}`} src={withBase(image.src)} alt={image.alt} loading={i === 0 ? 'eager' : 'lazy'} />)}
        </div>}
        <NewsBody text={item.content} />
        {item.linkUrl && <p className="nd-link"><a href={item.linkUrl} target="_blank" rel="noopener noreferrer">{item.linkLabel || '詳しくはこちら'}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a></p>}
      </div>
    </div>
  </div>;
}
