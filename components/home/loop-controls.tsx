'use client';

// Indicators shared by the home sliders.
export function LoopControls({ count, index, onGo, labels }: {
  count: number;
  index: number;
  onGo: (index: number) => void;
  labels: string[];
}) {
  return <div className="hl-loop">
    <div className="hl-loop-bars" role="group" aria-label="スライドの選択">
      {Array.from({ length: count }, (_, i) => <button key={i} type="button" aria-label={labels[i] ? `${i + 1}枚目：${labels[i]}` : `${i + 1}枚目`} aria-current={i === index} onClick={() => onGo(i)}><i /></button>)}
    </div>
  </div>;
}
