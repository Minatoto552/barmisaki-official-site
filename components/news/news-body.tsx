import { Fragment, type ReactNode } from 'react';

// Notice text as written in the admin console, rendered without HTML injection:
//   "■ " / "## " → heading, "・" / "- " / "• " → bullet list, a line of dashes → rule,
//   blank line → new paragraph, other line breaks kept, http(s) URLs → links (new tab, no opener).
const URL_RE = /(https?:\/\/[^\s<>"'（）「」]+)/g;

function linked(text: string): ReactNode[] {
  return text.split(URL_RE).map((part, i) => {
    if (!/^https?:\/\//.test(part)) return part;
    const url = part.replace(/[、。,.!?！？)]+$/, '');
    const rest = part.slice(url.length);
    return <Fragment key={i}><a href={url} target="_blank" rel="noopener noreferrer">{url}</a>{rest}</Fragment>;
  });
}

type Block = { kind: 'p' | 'h' | 'ul' | 'hr'; lines: string[] };

export function NewsBody({ text }: { text: string }) {
  const blocks: Block[] = [];
  const push = (kind: Block['kind'], line = '') => {
    const last = blocks[blocks.length - 1];
    if (last && last.kind === kind && (kind === 'p' || kind === 'ul')) last.lines.push(line);
    else blocks.push({ kind, lines: line ? [line] : [] });
  };
  let gap = true;
  for (const raw of text.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trimEnd();
    if (!line.trim()) { gap = true; continue; }
    if (/^\s*-{3,}\s*$/.test(line)) { blocks.push({ kind: 'hr', lines: [] }); gap = true; continue; }
    const heading = line.match(/^\s*(?:##+\s*|■\s*)(.+)$/);
    if (heading) { blocks.push({ kind: 'h', lines: [heading[1]] }); gap = true; continue; }
    const item = line.match(/^\s*(?:[・•]\s*|-\s+)(.+)$/);
    if (item) { push('ul', item[1]); gap = false; continue; }
    if (gap) blocks.push({ kind: 'p', lines: [line] });
    else push('p', line);
    gap = false;
  }
  return <div className="nb">{blocks.map((block, i) => {
    if (block.kind === 'hr') return <hr key={i} />;
    if (block.kind === 'h') return <h3 key={i}>{linked(block.lines[0])}</h3>;
    if (block.kind === 'ul') return <ul key={i}>{block.lines.map((line, j) => <li key={j}>{linked(line)}</li>)}</ul>;
    return <p key={i}>{block.lines.map((line, j) => <Fragment key={j}>{j > 0 && <br />}{linked(line)}</Fragment>)}</p>;
  })}</div>;
}
