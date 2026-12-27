'use client';
import { useEffect, useState } from 'react';
import { NEW_YEAR } from '@/lib/season';
import { withBase } from '@/lib/base-path';
import { burst } from './petals';

const START = Date.parse(NEW_YEAR.start);
const two = (value: number) => String(value).padStart(2, '0');

// First scene of the home page: a New Year table with the bar's black cat, and the greeting in brush lettering.
// Until midnight on January 1 it wishes a good year's end and counts down; then it turns into 謹賀新年 by itself.
export function NewYearOpening() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (document.documentElement.dataset.nyPreview) { setLeft(0); return; }
    let before = Date.now() < START;
    const tick = () => {
      const rest = Math.max(0, START - Date.now());
      setLeft(rest);
      if (before && rest === 0) { before = false; burst(90); }
      if (rest === 0) window.clearInterval(timer);
    };
    const timer = window.setInterval(tick, 1000);
    tick();
    return () => window.clearInterval(timer);
  }, []);

  const waiting = left !== null && left > 0;
  const words = waiting ? 'よいお年を' : '謹賀新年';
  const seconds = Math.ceil((left ?? 0) / 1000);
  return <section className="ny-open" aria-label="新年のごあいさつ" data-ready={left !== null || undefined}>
    <div className="ny-open-stage">
      <picture className="ny-open-photo">
        <source media="(max-width: 900px)" srcSet={withBase('/season/newyear/table-sp.webp')} width={1080} height={1800} />
        <img src={withBase('/season/newyear/table.webp')} alt="朱塗りの卓に並ぶ、黒い招き猫、鏡餅、紅白のカクテル、盃" width={2400} height={1350} fetchPriority="high" />
      </picture>
      <div className="ny-open-text">
        <h2 className="ny-kinga" key={words} aria-label={words}>
          {Array.from(words).map((letter, i) => <span key={i} aria-hidden="true" style={{ '--i': i } as React.CSSProperties}>{letter}</span>)}
        </h2>
        <p className="ny-wish">{waiting ? <>本年もご来店いただき、<br />ありがとうございました</> : <>二〇二七年　ひつじ年<br />本年もよろしくお願いいたします</>}</p>
      </div>
      {waiting && <p className="ny-count" role="timer" aria-live="off"><small>新しい年まで</small><b>{Math.floor(seconds / 86400)}</b>日<b>{two(Math.floor(seconds / 3600) % 24)}:{two(Math.floor(seconds / 60) % 60)}:{two(seconds % 60)}</b></p>}
      <a className="ny-to-omikuji" href="#omikuji">おみくじを引く</a>
    </div>
  </section>;
}
