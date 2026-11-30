// News text as written in the admin console: URLs become links, everything else stays plain text.
export function LinkedText({ text }: { text: string }) {
  return <>{text.split(/(https?:\/\/[^\s]+)/g).map((part, i) => (/^https?:\/\//.test(part)
    ? <a key={i} href={part} target="_blank" rel="noreferrer">{part}</a>
    : part))}</>;
}

export const newsDate = (value: string) => value.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$1.$2.$3');

// Where a notice sits on the news page (/news#…).
export const noticeAnchor = (notice: { id: string }) => `n-${notice.id.slice(0, 8)}`;
