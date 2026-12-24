'use client';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { NewsBody } from './news-body';
import { newsDate } from '@/components/site/linked-text';
import { withBase } from '@/lib/base-path';
import './news-dialog.css';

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
// Rises in over a blurred backdrop (and fades out when closed), keeps keyboard focus inside, locks the page behind it,
// and returns focus when it closes. The top is a dark band with the date in large numerals and the title.
export function NewsDialog({ item, label, onClose }: { item: NewsItem; label: string; onClose: () => void }) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [leaving, setLeaving] = useState(false);
  // Let the closing animation play before the dialog goes away (at once with reduced motion).
  const close = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { onClose(); return; }
    setLeaving(true);
    window.setTimeout(onClose, 260);
  }, [onClose]);
  const [year, month, day] = item.date.split('-');

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const { body, documentElement } = document;
    const gutter = window.innerWidth - documentElement.clientWidth;
    const saved = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    body.style.overflow = 'hidden';
    if (gutter > 0) body.style.paddingRight = `${gutter}px`;
    panel.current?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); close(); return; }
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
  }, [close]);

  return <div className="nd-backdrop" data-leaving={leaving || undefined} onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
    <div ref={panel} className="nd" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
      <button ref={closeButton} type="button" className="nd-close" onClick={close} aria-label="お知らせを閉じる">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      <div className="nd-scroll">
        <header className="nd-head">
          <p className="nd-tags"><em>{label}</em><span>{item.category}</span></p>
          {item.date && <time className="nd-date" dateTime={item.publishAt} aria-label={newsDate(item.date)}>
            <b>{month}<i>.</i>{day}</b><small>{year}</small>
          </time>}
          <h2 id={titleId} className="nd-title">{item.title}</h2>
        </header>
        <div className="nd-main">
          {item.images.length > 0 && <div className="nd-images">
            {item.images.map((image, i) => <img key={`${image.src}-${i}`} src={withBase(image.src)} alt={image.alt} loading={i === 0 ? 'eager' : 'lazy'} />)}
          </div>}
          <NewsBody text={item.content} />
          {item.linkUrl && <p className="nd-link"><a href={item.linkUrl} target="_blank" rel="noopener noreferrer">{item.linkLabel || '詳しくはこちら'}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a></p>}
        </div>
      </div>
      <div className="nd-actions">
        <a href={withBase('/news')}>お知らせ一覧へ<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
        <button type="button" onClick={close}>閉じる</button>
      </div>
    </div>
  </div>;
}
