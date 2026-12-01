'use client';
import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { links } from '@/app/content-data';
import { siteMenu } from './menu';
import { withBase } from '@/lib/base-path';

// Header on every page: logo, the menu, and the X / VRChat group links. (No notice band: news lives in the NEWS section.)
export function SiteHeader({ current }: { current?: 'cast' | 'news' | 'menu' }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return <>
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
