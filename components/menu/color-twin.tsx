'use client';
import { useState } from 'react';

type Color = { name: string; hex: string };

// カラーツイン: pick two colours and the two options to see the combination in a glass.
// Only a preview of the order choices; nothing is ordered from the site.
export function ColorTwin({ colors, options }: { colors: Color[]; options: string[] }) {
  const [first, setFirst] = useState(0);
  const [second, setSecond] = useState(1);
  const [on, setOn] = useState<boolean[]>(options.map(() => false));
  const a = colors[first];
  const b = colors[second];
  const soda = on[0];

  return <div className="mn-twin-play">
    <figure className="mn-glass" aria-label={`${a.name} × ${b.name}`}>
      <svg viewBox="0 0 200 240" role="img" aria-hidden="true">
        <defs>
          <linearGradient id="mn-mix" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={a.hex} />
            <stop offset=".42" stopColor={a.hex} />
            <stop offset=".58" stopColor={b.hex} />
            <stop offset="1" stopColor={b.hex} />
          </linearGradient>
          <clipPath id="mn-bowl"><path d="M28 34 H172 L100 128 Z" /></clipPath>
        </defs>
        <path d="M28 34 H172 L100 128 Z" fill="url(#mn-mix)" className="mn-drink" />
        {soda && <g clipPath="url(#mn-bowl)" className="mn-bubbles">
          {[[70, 60, 3], [96, 84, 2.4], [118, 56, 2.8], [104, 104, 2], [134, 46, 2.2], [84, 44, 1.8]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} style={{ animationDelay: `${i * .35}s` }} />)}
        </g>}
        <path d="M20 30 H180 L100 132 Z" className="mn-glass-line" />
        <path d="M100 132 V206 M64 214 Q100 202 136 214" className="mn-glass-line" />
      </svg>
      <figcaption>{a.name} × {b.name}{options.map((option, i) => <small key={option}>{option}{on[i] ? 'あり' : 'なし'}</small>)}</figcaption>
    </figure>

    <div className="mn-twin-controls">
      {[['1色目', first, setFirst], ['2色目', second, setSecond]].map(([label, value, set]) => <div key={label as string} className="mn-twin-row" role="group" aria-label={label as string}>
        <span>{label as string}</span>
        <div className="mn-swatches">{colors.map((color, i) => <button key={color.name} type="button" aria-pressed={value === i} aria-label={color.name} title={color.name} style={{ '--c': color.hex } as React.CSSProperties} onClick={() => (set as (n: number) => void)(i)}><i /></button>)}</div>
      </div>)}
      {options.map((option, i) => <div key={option} className="mn-twin-row" role="group" aria-label={option}>
        <span>{option}</span>
        <div className="mn-toggle">{[true, false].map((value) => <button key={String(value)} type="button" aria-pressed={on[i] === value} onClick={() => setOn(on.map((v, j) => (j === i ? value : v)))}>{value ? 'あり' : 'なし'}</button>)}</div>
      </div>)}
    </div>
  </div>;
}
