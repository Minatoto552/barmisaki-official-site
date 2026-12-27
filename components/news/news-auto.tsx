'use client';
import { useCallback, useEffect, useState } from 'react';
import { NewsDialog, isLive, type NewsItem } from './news-dialog';

const SEEN_KEY = 'barmisaki-news-shown';

function seen(): string[] {
  try { return JSON.parse(window.sessionStorage.getItem(SEEN_KEY) ?? '[]'); } catch { return []; }
}
function remember(id: string) {
  try { window.sessionStorage.setItem(SEEN_KEY, JSON.stringify([...new Set([...seen(), id])])); } catch { /* storage blocked: shown once per page load */ }
}

// On a visit, open the newest live notice once per browser tab. A newer notice opens on the next page load.
// Opening notices from the NEWS list is not limited by this.
export function NewsAuto({ notices }: { notices: NewsItem[] }) {
  const [item, setItem] = useState<NewsItem | null>(null);
  useEffect(() => {
    // Old URLs only forward to another page; let the page they land on show the notice.
    if (document.querySelector('meta[http-equiv="refresh"]')) return;
    const latest = notices.filter((notice) => isLive(notice)).sort((a, b) => b.publishAt.localeCompare(a.publishAt))[0];
    if (!latest || seen().includes(latest.id)) return;
    // While the New Year opening plays, wait until it has shown the page.
    const timer = window.setTimeout(() => { remember(latest.id); setItem(latest); }, document.documentElement.dataset.nyDawn ? 3200 : 0);
    return () => window.clearTimeout(timer);
  }, [notices]);
  const close = useCallback(() => setItem(null), []);
  return item ? <NewsDialog item={item} label="最新のお知らせ" onClose={close} /> : null;
}
