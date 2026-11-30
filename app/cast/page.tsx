import type { Metadata } from 'next';
import '@/components/site/site.css';
import './cast.css';
import { SiteHeader } from '@/components/site/site-header';
import { SiteFooter } from '@/components/site/site-footer';
import { members, noticeTitles } from '../site';
import { CastDirectory } from './cast-directory';

export const metadata: Metadata = { title: 'メンバー紹介 | BarMisaki', description: 'BarMisakiのキャスト・スタッフをご紹介します。' };

export default function Page() {
  return <main className="sx cd">
    <SiteHeader notices={noticeTitles} current="cast" />
    <CastDirectory members={members} />
    <SiteFooter />
  </main>;
}
