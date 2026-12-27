'use client';
import { useEffect, useRef, useState } from 'react';
import { withBase } from '@/lib/base-path';
import { burst } from './petals';

type Color = { name: string; hex: string };
type Cast = { name: string; photo: string };
type Fortune = { rank: string; weight: number; words: string[] };
type Slip = { number: number; rank: string; words: string; colors: [Color, Color]; food: string; cast: Cast };

const FORTUNES: Fortune[] = [
  { rank: '大吉', weight: 5, words: ['願いごと、叶う。会いたい人には自分から声をかけて吉。', '今年いちばんの夜に出会う。思い立った日が吉日。'] },
  { rank: '中吉', weight: 4, words: ['待ち人、少し遅れて来る。グラスを片手にゆっくり待て。', '楽しい話が舞い込む。聞き上手に福あり。'] },
  { rank: '小吉', weight: 4, words: ['小さな縁が大きく育つ。はじめましての挨拶を大切に。', '写真を一枚残すべし。あとで宝物になる。'] },
  { rank: '吉', weight: 4, words: ['何ごとも乾杯から始まる。迷ったら、まず一杯。', 'いつもの場所に福あり。変わらぬ顔ぶれを大切に。'] },
  { rank: '末吉', weight: 3, words: ['急がば回れ。夜ふかしはほどほどに、水分を忘れずに。', '運はこれから上り坂。笑う門には福来たる。'] },
];
const SHAKE_MS = 1700;
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const kanji = (value: number) => {
  const digits = '〇一二三四五六七八九', ten = Math.floor(value / 10);
  return `${ten > 1 ? digits[ten] : ''}${ten ? '十' : ''}${value % 10 ? digits[value % 10] : ''}`;
};

function draw(colors: Color[], foods: string[], casts: Cast[]): Slip {
  const fortune = pick(FORTUNES.flatMap((item) => Array<Fortune>(item.weight).fill(item)));
  const first = pick(colors);
  return {
    number: 1 + Math.floor(Math.random() * 50), rank: fortune.rank, words: pick(fortune.words),
    colors: [first, pick(colors.filter((color) => color !== first))], food: pick(foods), cast: pick(casts),
  };
}

// New Year fortune slips: a fortune, a drink and a dish from the real menu, and one of the published members.
// Everything is picked in the browser; nothing is stored or sent.
export function Omikuji({ colors, foods, casts }: { colors: Color[]; foods: string[]; casts: Cast[] }) {
  const [slip, setSlip] = useState<Slip | null>(null);
  const [shaking, setShaking] = useState(false);
  const timer = useRef(0);
  const paper = useRef<HTMLDivElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const start = () => {
    if (shaking) return;
    const next = draw(colors, foods, casts);
    new Image().src = withBase(next.cast.photo);
    setSlip(null); setShaking(true);
    timer.current = window.setTimeout(() => {
      setShaking(false); setSlip(next);
      if (next.rank === '大吉') burst(70);
      requestAnimationFrame(() => paper.current?.focus({ preventScroll: true }));
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : SHAKE_MS);
  };
  const share = slip && `https://x.com/intent/post?${new URLSearchParams({
    text: `BarMisakiの新年おみくじは「${slip.rank}」！\n今夜の一杯：カラーツイン（${slip.colors.map((color) => color.name).join('×')}）\n縁のあるキャスト：${slip.cast.name}\n`,
    url: 'https://barmisaki-official-site.vercel.app/',
  })}`;

  return <section id="omikuji" className="ny-omikuji" aria-labelledby="ny-omikuji-title">
    <p className="ny-line" aria-label="今年の一杯目は、何色にする？">{['今年の一杯目は、', '何色にする？'].map((part) => <span key={part} aria-hidden="true">{Array.from(part).map((letter, i) => <i key={i}>{letter}</i>)}</span>)}</p>
    <div className="ny-omikuji-text">
      <h2 id="ny-omikuji-title" className="sx-h2">新年おみくじ</h2>
      <p>今年の運だめしをどうぞ。運勢と一緒に、今夜の一杯と、縁のあるキャストをお告げします。</p>
      <div className="ny-actions">
        <button type="button" className="ny-draw" onClick={start} disabled={shaking}>{slip ? 'もう一度引く' : 'おみくじを引く'}</button>
        {share && <a className="ny-share" href={share} target="_blank" rel="noopener noreferrer">結果をXに投稿する</a>}
      </div>
      <p className="sx-note">お楽しみ用のおみくじです。キャストの出勤をお知らせするものではありません。</p>
    </div>

    <div className="ny-stage" data-state={shaking ? 'shaking' : slip ? 'open' : 'idle'} aria-live="polite">
      {!slip && <button type="button" className="ny-box" onClick={start} disabled={shaking} aria-label="おみくじの箱を振る">
        <img src={withBase('/season/newyear/omikuji.webp')} alt="" width={760} height={1140} loading="lazy" />
        <span className="ny-stick"><img src={withBase('/season/newyear/stick.webp')} alt="" width={760} height={1140} loading="lazy" /></span>
      </button>}
      {slip && <div className="ny-slip" ref={paper} tabIndex={-1} role="group" aria-label={`おみくじの結果：${slip.rank}`}>
        <figure><img src={withBase(slip.cast.photo)} alt="" width={600} height={800} /><figcaption><small>縁のあるキャスト</small>{slip.cast.name}</figcaption></figure>
        <div className="ny-slip-text">
          <p className="ny-slip-no">第{kanji(slip.number)}番</p>
          <p className="ny-slip-rank">{slip.rank}</p>
          <p className="ny-slip-words">{slip.words}</p>
          <dl>
            <div><dt>一杯</dt><dd>カラーツイン {slip.colors.map((color) => <span key={color.name}><i style={{ background: color.hex }} />{color.name}</span>)}</dd></div>
            <div><dt>肴</dt><dd>{slip.food}</dd></div>
          </dl>
        </div>
      </div>}
    </div>
  </section>;
}
