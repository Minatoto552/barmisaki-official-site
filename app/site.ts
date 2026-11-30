// Public site data: generated/site-data.json (written by scripts/sync-site-data.mjs from the admin data, with
// members who have left already removed) joined with the local photos. Read at build time only.
import data from './generated/site-data.json';
import home from './generated/home-settings.json';
import { castPhotos } from './cast/cast-photos';
import { instanceLeaders } from './cast/instance-leaders';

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

export type Notice = { id: string; title: string; date: string; content: string };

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

export const notices: Notice[] = data.news;
// What the notice band at the top of every page needs (the full text stays on /news).
export const noticeTitles = notices.map(({ id, title, date }) => ({ id, title, date }));

// A short, single-paragraph cut of a notice for the home page; the full text is on /news.
export function excerpt(text: string, length = 110) {
  const flat = text.replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim();
  return flat.length > length ? `${flat.slice(0, length).trimEnd()}…` : flat;
}
