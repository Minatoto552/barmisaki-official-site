import type { Metadata } from 'next';
import '@/components/site/site.css';
import { SiteHeader } from '@/components/site/site-header';
import { SiteFooter } from '@/components/site/site-footer';
import { NewsSection } from '@/components/news/news-section';
import { noticeTitles, newsImage, notices } from '../site';

export const metadata: Metadata = { title: 'お知らせ | BarMisaki', description: 'BarMisakiからのお知らせです。' };

// News page: photo and list, each notice read in full in the shared dialog. The home page links here.
export default function Page() {
  return <main className="sx">
    <SiteHeader notices={noticeTitles} current="news" />
    <NewsSection notices={notices} image={newsImage} />
    <SiteFooter />
  </main>;
}
