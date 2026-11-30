import type { Metadata } from 'next';
import '@/components/site/site.css';
import './news.css';
import { SiteHeader } from '@/components/site/site-header';
import { SiteFooter } from '@/components/site/site-footer';
import { LinkedText, newsDate, noticeAnchor } from '@/components/site/linked-text';
import { noticeTitles, notices } from '../site';

export const metadata: Metadata = { title: 'お知らせ | BarMisaki', description: 'BarMisakiからのお知らせです。' };

// Every published notice in full, newest first. The home page shows the latest ones cut short and links here.
export default function Page() {
  return <main className="sx nw">
    <SiteHeader notices={noticeTitles} current="news" />
    <section className="nw-wrap" aria-labelledby="nw-title">
      <h1 id="nw-title" className="sx-h1">お知らせ</h1>
      {notices.length ? <>
        <ol className="nw-index">{notices.map((notice) => <li key={notice.id}>
          <a href={`#${noticeAnchor(notice)}`}>{notice.date && <time dateTime={notice.date}>{newsDate(notice.date)}</time>}<span>{notice.title}</span></a>
        </li>)}</ol>
        {notices.map((notice) => <article key={notice.id} id={noticeAnchor(notice)} className="nw-item">
          <header>
            {notice.date && <time dateTime={notice.date}>{newsDate(notice.date)}</time>}
            <h2>{notice.title}</h2>
          </header>
          <div className="nw-body"><LinkedText text={notice.content} /></div>
        </article>)}
      </> : <p className="nw-empty">現在お知らせはありません。</p>}
    </section>
    <SiteFooter />
  </main>;
}
