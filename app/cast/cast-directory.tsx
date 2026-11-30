'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Member } from '../site';
import { profileImage } from './card-image';
import { withBase } from '@/lib/base-path';

// Cast list: everyone currently at BarMisaki, photo first. Generation and role combine; the name search narrows further.
const generations = ['1期生', '2期生', '3期生'];
// Role filter: cast or staff, plus instance leaders (IL), who are also cast or staff.
const roles: [string, string][] = [['CAST', 'キャスト'], ['STAFF', 'スタッフ'], ['IL', 'IL（インスタンスリーダー）']];
const roleLabel = (member: Member) => [member.role === 'STAFF' ? 'スタッフ' : 'キャスト', member.requestUrl ? 'IL' : ''].filter(Boolean).join('・');
const fold = (value: string) => value.normalize('NFKC').toLowerCase().replace(/\s+/g, '');

type Filters = { generation: string; role: string; query: string };
const matches = (member: Member, { generation, role, query }: Filters) =>
  (generation === 'all' || member.generation === generation)
  && (role === 'all' || (role === 'IL' ? Boolean(member.requestUrl) : member.role === role))
  && (!query || fold(member.name).includes(fold(query)));

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" className="cd-chip" aria-pressed={active} onClick={onClick}>{children}</button>;
}

function Profile({ list, index, onMove, onClose }: { list: Member[]; index: number; onMove: (step: number) => void; onClose: () => void }) {
  const member = list[index];
  const [photo, setPhoto] = useState(0);
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => { setPhoto(0); }, [member.id]);
  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    close.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') onMove(1);
      if (event.key === 'ArrowLeft') onMove(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', onKey); };
  }, [onClose, onMove]);
  const shot = member.photos[photo % Math.max(1, member.photos.length)];

  return <div className="cd-dialog" role="dialog" aria-modal="true" aria-label={`${member.name}のプロフィール`} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <article className="cd-sheet">
      <button ref={close} type="button" className="cd-close" onClick={onClose} aria-label="閉じる"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
      <div className="cd-sheet-photo">
        {shot && <img key={shot.full} {...profileImage(shot.card, shot.full)} alt={member.name} />}
        {member.photos.length > 1 && <div className="cd-sheet-shots" role="group" aria-label="写真の切り替え">
          {member.photos.map((item, i) => <button key={item.card} type="button" aria-label={`写真${i + 1}`} aria-pressed={i === photo % member.photos.length} onClick={() => setPhoto(i)}><i /></button>)}
        </div>}
      </div>
      <div className="cd-sheet-body">
        <p className="cd-meta">{[member.generation, roleLabel(member)].filter(Boolean).join(' / ')}</p>
        <h2>{member.name}</h2>
        {member.favorite && <dl><dt>好きなもの</dt><dd>{member.favorite}</dd></dl>}
        {member.message && <p className="cd-message">{member.message}</p>}
        {member.xUrl && <a className="sx-more" href={member.xUrl} target="_blank" rel="noreferrer">Xを見る<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>}
        {member.requestUrl && <div className="cd-request">
          <p className="cd-request-label">IL（インスタンスリーダー）</p>
          <a className="sx-more" href={member.requestUrl} target="_blank" rel="noreferrer">リクインURL<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
          <p className="cd-request-note">※イベントへの入室以外の理由で、フレンド申請やリクインを送ることはご遠慮ください。</p>
        </div>}
        {list.length > 1 && <div className="cd-sheet-step">
          <button type="button" className="sx-arrow" aria-label="前の人" onClick={() => onMove(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
          <span>{index + 1} / {list.length}</span>
          <button type="button" className="sx-arrow" aria-label="次の人" onClick={() => onMove(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
        </div>}
      </div>
    </article>
  </div>;
}

export function CastDirectory({ members }: { members: Member[] }) {
  const [generation, setGeneration] = useState('all');
  const [role, setRole] = useState('all');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<number | null>(null);

  const list = useMemo(() => members.filter((member) => matches(member, { generation, role, query })), [members, generation, role, query]);
  const filtered = generation !== 'all' || role !== 'all' || query !== '';
  const reset = () => { setGeneration('all'); setRole('all'); setQuery(''); };

  return <section className="cd-wrap" aria-labelledby="cd-title">
    {/* Banner: one existing cast photo across the page, placed from the face point (PC and phone separately). */}
    <div className="cd-banner">
      <img src={withBase('/cast-banner/cast-banner.webp')} width={810} height={1440} alt="" fetchPriority="high" />
      <h1 id="cd-title">メンバー紹介</h1>
    </div>

    <div className="cd-filters">
      <div className="cd-groups">
        <div className="cd-group" role="group" aria-labelledby="cd-gen">
          <span id="cd-gen" className="cd-label">所属期</span>
          <div className="cd-chips">
            <Chip active={generation === 'all'} onClick={() => setGeneration('all')}>すべて</Chip>
            {generations.map((value) => <Chip key={value} active={generation === value} onClick={() => setGeneration(value)}>{value}</Chip>)}
          </div>
        </div>
        <div className="cd-group" role="group" aria-labelledby="cd-role">
          <span id="cd-role" className="cd-label">役割</span>
          <div className="cd-chips">
            <Chip active={role === 'all'} onClick={() => setRole('all')}>すべて</Chip>
            {roles.map(([value, label]) => <Chip key={value} active={role === value} onClick={() => setRole(value)}>{label}</Chip>)}
          </div>
        </div>
      </div>
      <div className="cd-search">
        <label className="cd-label" htmlFor="cd-query">名前から探す</label>
        <div className="cd-input">
          <input id="cd-query" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="名前を入力" autoComplete="off" />
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
        </div>
      </div>
    </div>

    <div className="cd-status">
      <h2 aria-live="polite">該当メンバー<small>{list.length}名</small></h2>
      <button type="button" className="cd-reset" onClick={reset} disabled={!filtered}>条件をリセット</button>
    </div>

    {list.length ? <ul className="cd-grid">
      {list.map((member, i) => <li key={member.id}>
        <button type="button" className="cd-card" onClick={() => setOpen(i)} aria-label={`${member.name}のプロフィールを開く`}>
          <span className="cd-photo">
            {member.list && <picture>
              <source media="(max-width: 900px)" srcSet={withBase(member.list.sp)} />
              <img src={withBase(member.list.pc)} alt="" width={600} height={800} loading={i < 8 ? 'eager' : 'lazy'} draggable={false} />
            </picture>}
          </span>
          <span className="cd-name">{member.name}</span>
          <span className="cd-meta">{[member.generation, roleLabel(member)].filter(Boolean).join(' / ')}</span>
        </button>
      </li>)}
    </ul> : <div className="cd-empty">
      <p>条件に合うメンバーはいません。</p>
      <button type="button" className="cd-reset" onClick={reset}>条件をリセット</button>
    </div>}

    {open !== null && list[open] && <Profile
      list={list}
      index={open}
      onMove={(step) => setOpen((index) => ((index ?? 0) + step + list.length) % list.length)}
      onClose={() => setOpen(null)}
    />}
  </section>;
}
