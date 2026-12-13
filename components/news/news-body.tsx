import { Fragment, type ReactNode } from 'react';

// Notice text as written in the admin console, rendered without HTML injection:
//   "# " through "### " and "■ " → headings, "・" / "- " / "• " → bullet list,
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

const INLINE_RE = /(\*\*[^*\n]+\*\*|\[[^\]\n]+\]\(https?:\/\/[^\s<>]+?\))/g;

function inline(text: string): ReactNode[] {
  return text.split(INLINE_RE).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s<>]+)\)$/);
    if (link) return <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer">{link[1]}</a>;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={i}>{linked(part.slice(2, -2))}</strong>;
    }
    return <Fragment key={i}>{linked(part)}</Fragment>;
  });
}

type Block = { kind: 'p' | 'h' | 'ul' | 'hr'; lines: string[]; level?: number };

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
    const heading = line.match(/^\s*(#{1,6}\s+|■\s*)(\S.*)$/);
    if (heading) {
      const marker = heading[1].trim();
      blocks.push({ kind: 'h', level: marker === '■' ? 2 : marker.length, lines: [heading[2]] });
      gap = true;
      continue;
    }
    const item = line.match(/^\s*(?:[・•]\s*|-\s+)(.+)$/);
    if (item) { push('ul', item[1]); gap = false; continue; }
    // Existing line breaks already render as <br>; remove the Markdown hard-break marker.
    const paragraph = line.replace(/\\$/, '');
    if (gap) blocks.push({ kind: 'p', lines: [paragraph] });
    else push('p', paragraph);
    gap = false;
  }
  return <div className="nb">{blocks.map((block, i) => {
    if (block.kind === 'hr') return <hr key={i} />;
    if (block.kind === 'h') {
      const Heading = block.level === 1 ? 'h3' : block.level === 2 ? 'h4' : 'h5';
      return <Heading key={i}>{inline(block.lines[0])}</Heading>;
    }
    if (block.kind === 'ul') return <ul key={i}>{block.lines.map((line, j) => <li key={j}>{inline(line)}</li>)}</ul>;
    return <p key={i}>{block.lines.map((line, j) => <Fragment key={j}>{j > 0 && <br />}{inline(line)}</Fragment>)}</p>;
  })}</div>;
}
