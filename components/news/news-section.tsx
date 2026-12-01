'use client';
import { useCallback, useEffect, useState } from 'react';
import { NewsDialog, type NewsItem } from './news-dialog';
import { newsDate, noticeAnchor } from '@/components/site/linked-text';
import { withBase } from '@/lib/base-path';
import './news-section.css';

const FIRST = 5;
const STEP = 10;

// The news page: a tall photo on the left (PC only) and the list on the right. Titles open the full notice in the
// shared dialog; older notices are added in place. /news#n-xxxxxxxx (from the home page) opens that notice directly.
export function NewsSection({ notices, image }: { notices: NewsItem[]; image: { src: string; position: string } | null }) {
  const [shown, setShown] = useState(FIRST);
  const [open, setOpen] = useState<NewsItem | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const rest = notices.length - shown;

  useEffect(() => {
    const index = notices.findIndex((notice) => `#${noticeAnchor(notice)}` === window.location.hash);
    if (index < 0) return;
    if (index >= FIRST) setShown(FIRST + Math.ceil((index + 1 - FIRST) / STEP) * STEP);
    setOpen(notices[index]);
  }, [notices]);

  return <section id="news" className={`ns${image ? '' : ' is-wide'}`} aria-labelledby="ns-title">
    {image && <div className="ns-photo" aria-hidden="true">
      <img src={withBase(image.src)} alt="" style={{ objectPosition: image.position }} loading="lazy" />
    </div>}
    <div className="ns-main">
      <h1 id="ns-title" className="ns-title"><span>NEWS</span><small>お知らせ</small></h1>
      {notices.length ? <>
        <ul className="ns-list">
          {notices.slice(0, shown).map((notice) => <li key={notice.id}>
            <button type="button" onClick={() => setOpen(notice)}>
              <time dateTime={notice.publishAt}>{newsDate(notice.date)}</time>
              <span>{notice.title}</span>
            </button>
          </li>)}
        </ul>
        {rest > 0 && <button type="button" className="ns-more" onClick={() => setShown(shown + STEP)}>
          {shown === FIRST ? 'すべてのお知らせを見る' : 'さらに表示'}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>}
      </> : <p className="ns-empty">現在お知らせはありません</p>}
    </div>
    {open && <NewsDialog item={open} label="お知らせ" onClose={close} />}
  </section>;
}
