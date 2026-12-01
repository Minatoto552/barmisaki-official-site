// Public site data: generated/site-data.json (written by scripts/sync-site-data.mjs from the admin data, with
// members who have left already removed) joined with the local photos. Read at build time only.
import data from './generated/site-data.json';
import home from './generated/home-settings.json';
import { castPhotos } from './cast/cast-photos';
import { instanceLeaders } from './cast/instance-leaders';
import type { NewsItem } from '@/components/news/news-dialog';
import type { BusinessDay } from '@/components/home/business-days';

export type Member = {
  id: string;
  name: string;
  generation: string;          // '1期生' | '2期生' | '3期生' (as recorded in the admin data)
  role: 'CAST' | 'STAFF';
  requestUrl: string;          // set for instance leaders (IL): where to send a request-invite
  list: { pc: string; sp: string } | null; // 3:4 list photos (public/cast-list)
  photos: { card: string; full: string }[];
  xUrl: string;
  favorite: string;
  message: string;
};

export type { NewsItem as Notice } from '@/components/news/news-dialog';

const slugOf = (card: string) => card.split('/').pop()!.replace(/(-card)?\.(webp|jpg|png)$/, '');

export const members: Member[] = data.casts.map((cast) => {
  const media = (home.memberMedia as Record<string, { photos: {card: string; full: string}[]; list: {pc: string; sp: string} | null; requestUrl: string }>)[cast.id];
  const photos = media?.photos ?? castPhotos[cast.name] ?? castPhotos[cast.name.trim()] ?? [];
  const slug = photos[0] ? slugOf(photos[0].card) : '';
  return {
    ...cast,
    name: cast.name.trim(),
    role: cast.role === 'STAFF' ? 'STAFF' : 'CAST',
    list: media ? media.list : slug ? { pc: `/cast-list/${slug}-pc.webp`, sp: `/cast-list/${slug}-sp.webp` } : null,
    photos,
    requestUrl: media?.requestUrl ?? instanceLeaders[cast.id]?.requestUrl ?? '',
  };
});

// Published notices (drafts and future-dated ones are left out when the data is written), newest first.
export const notices = (data.news as unknown as NewsItem[]).map((notice) => ({
  ...notice,
  publishAt: notice.publishAt ?? `${notice.date}T00:00:00+09:00`,
  category: notice.category ?? 'お知らせ',
  images: notice.images ?? [],
  linkUrl: notice.linkUrl ?? '',
  linkLabel: notice.linkLabel ?? '',
}));

// Photo beside the NEWS list on PC: the one set in the admin, else the site's own portrait (cast cut-out on the
// pale ground, colour only slightly softened).
const newsPhoto = (home.settings as { newsImage?: { src: string; position: string } }).newsImage;
export const newsImage = newsPhoto?.src
  ? { src: newsPhoto.src, position: newsPhoto.position || '50% 30%' }
  : { src: '/home/news-portrait.webp', position: '50% 30%' };

// Business nights (published only); the site picks the current month in Japan time.
export const schedule = ((home as { schedule?: BusinessDay[] }).schedule ?? []);

// A short, single-paragraph cut of a notice for the home page; the full text is on /news.
export function excerpt(text: string, length = 110) {
  const flat = text
    .replace(/https?:\/\/\S+/g, '')
    .replace(/^\s*-{3,}\s*$/gm, '') // rules
    .replace(/^\s*(?:##+|■|[・•]|-\s)\s*/gm, '') // heading / bullet marks
    .replace(/\s+/g, ' ')
    .trim();
  return flat.length > length ? `${flat.slice(0, length).trimEnd()}…` : flat;
}

export const noticeTitles = notices.map(({ id, title, date }) => ({ id, title, date }));
