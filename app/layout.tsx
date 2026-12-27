import type { Metadata } from 'next';
import './globals.css';
import { withBase } from '@/lib/base-path';
import { NewsAuto } from '@/components/news/news-auto';
import { notices } from './site';
import { SEASON } from '@/lib/season';
import { Snowfall } from '@/components/season/snowfall';
import { Petals } from '@/components/season/petals';
import { NewYearDawn, NewYearScript } from '@/components/season/newyear-doors';
import '@/components/season/christmas.css';
import '@/components/season/newyear.css';
import '@/components/site/motion.css';
import { SiteMotion } from '@/components/site/motion';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ?? 'https://barmisaki-official-site.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'BarMisaki | VRChat Bar Event',
  description: 'キャスト＆スタッフ全員が海咲ちゃん。VRChatで月2回開催するBarイベント「BarMisaki」の公式サイトです。',
  icons: { icon: withBase('/barmisaki-icon-192.png'), apple: withBase('/barmisaki-icon-192.png') },
  openGraph: {
    title: 'BarMisaki | VRChat Bar Event',
    description: 'キャスト＆スタッフ全員が海咲ちゃん。VRChatで過ごす、特別な夜を。',
    type: 'website',
    images: [{ url: withBase('/barmisaki-share-card.jpg'), width: 1200, height: 630, alt: 'BarMisakiのロゴと店内' }],
  },
  // Google Search Console ownership check (<meta name="google-site-verification">).
  verification: { google: 'gVMtbvl6h7hd-E_3REx5gA6FYuIHxHAeMn3dFJ6J2n4' },
  twitter: {
    card: 'summary_large_image',
    title: 'BarMisaki | VRChat Bar Event',
    description: 'キャスト＆スタッフ全員が海咲ちゃん。VRChatで過ごす、特別な夜を。',
    images: [withBase('/barmisaki-share-card.jpg')],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ja" data-season={SEASON ?? undefined} suppressHydrationWarning>
    <head>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Shippori+Mincho:wght@500;600&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap" />
      {SEASON === 'newyear' && <>
        {/* Brush lettering, only the characters the New Year layer writes with it */}
        <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=Yuji+Boku&display=swap&text=${encodeURIComponent('迎春謹賀新年よいおを大中小末吉みくじ')}`} />
        <NewYearScript />
      </>}
    </head>
    <body>{SEASON === 'newyear' && <NewYearDawn />}{children}<SiteMotion />{SEASON === 'christmas' && <Snowfall />}{SEASON === 'newyear' && <Petals />}<NewsAuto notices={notices} /></body>
  </html>;
}
