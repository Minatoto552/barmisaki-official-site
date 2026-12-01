'use client';
import { useEffect, useState } from 'react';
import type { Notice } from '@/app/site';
import { Users } from 'lucide-react';
import { links } from '@/app/content-data';
import { siteMenu } from './menu';
import { newsDate as date, noticeAnchor } from './linked-text';
import { withBase } from '@/lib/base-path';

type NoticeTitle = Pick<Notice, 'id' | 'title' | 'date'>;

// Top of every page: a thin notice band (real admin news only), then the header with the menu.
// The band only shows the title; 「詳しく」 opens the full notice on the news page.
const ROTATE_MS = 6000;
function NoticeBar({ notices }: { notices: NoticeTitle[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = notices.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % count), ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  if (!count) return null;
  const notice = notices[index];
  const step = (by: number) => setIndex((i) => (i + by + count) % count);

  return <div className="sx-notice" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
    <div className="sx-notice-bar">
      {count > 1 && <button type="button" className="sx-notice-step" aria-label="前のお知らせ" onClick={() => step(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg></button>}
      <a className="sx-notice-title" href={withBase(`/news#${noticeAnchor(notice)}`)}>
        <span key={notice.id} className="sx-notice-text">
          {notice.date && <time dateTime={notice.date}>{date(notice.date)}</time>}
          <span>{notice.title}</span>
        </span>
        <span className="sx-notice-toggle">詳しく</span>
      </a>
      {count > 1 && <button type="button" className="sx-notice-step" aria-label="次のお知らせ" onClick={() => step(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></button>}
    </div>
  </div>;
}

export function SiteHeader({ notices, current }: { notices: NoticeTitle[]; current?: 'cast' | 'news' | 'menu' }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return <>
    <NoticeBar notices={notices} />
    <header className="sx-header" data-open={open || undefined}>
      <a className="sx-logo" href={withBase('/')} aria-label="BAR MISAKI ホーム"><span aria-hidden="true" /></a>
      <button type="button" className="sx-burger" aria-expanded={open} aria-controls="sx-menu" aria-label={open ? 'メニューを閉じる' : 'メニューを開く'} onClick={() => setOpen(!open)}><i /><i /></button>
      <nav id="sx-menu" className="sx-menu" aria-label="メニュー">
        <ul>{siteMenu.map((item) => <li key={item.href}>
          <a href={withBase(item.href)} aria-current={current && item.href === `/${current}` ? 'page' : undefined} onClick={() => setOpen(false)}>{item.label}</a>
        </li>)}</ul>
      </nav>
      <ul className="sx-social">
        <li><a href={links.x} target="_blank" rel="noreferrer" aria-label="BarMisaki 公式X" title="公式X">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.5 22H2.3l7.9-9L1.8 2h6.5l4.5 6.7L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z" /></svg>
        </a></li>
        <li><a href={links.vrchat} target="_blank" rel="noreferrer" aria-label="BarMisaki VRChatグループ" title="VRChatグループ"><Users aria-hidden="true" strokeWidth={1.6} /></a></li>
      </ul>
    </header>
  </>;
}
