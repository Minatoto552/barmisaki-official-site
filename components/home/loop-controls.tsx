'use client';

// Arrows and indicators shared by the home sliders.
export function LoopControls({ count, index, onGo, labels, what }: {
  count: number;
  index: number;
  onGo: (index: number) => void;
  labels: string[];
  what: string; // e.g. 'キャスト', '写真'
}) {
  return <div className="hl-loop">
    <button type="button" className="sx-arrow" aria-label={`前の${what}`} onClick={() => onGo(index - 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
    <div className="hl-loop-bars" role="group" aria-label="スライドの選択">
      {Array.from({ length: count }, (_, i) => <button key={i} type="button" aria-label={labels[i] ? `${i + 1}枚目：${labels[i]}` : `${i + 1}枚目`} aria-current={i === index} onClick={() => onGo(i)}><i /></button>)}
    </div>
    <button type="button" className="sx-arrow" aria-label={`次の${what}`} onClick={() => onGo(index + 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
  </div>;
}
