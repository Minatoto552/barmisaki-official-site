import '@/components/site/site.css';
import './home.css';
import config from './generated/home-settings.json';
import { SiteHeader } from '@/components/site/site-header';
import { SiteFooter } from '@/components/site/site-footer';
import { HeroSlider, type HeroSlide } from '@/components/home/hero-slider';
import { CastStrip, type StripCast } from '@/components/home/cast-strip';
import { StoreSlider, type StorePhoto } from '@/components/home/store-slider';
import { houseRules, joinNote, joinOpen, joinSteps, links, recruitment, siteFacts } from './content-data';
import { noticeTitles, excerpt as cutNotice, members, notices, schedule } from './site';
import { newsDate, noticeAnchor } from '@/components/site/linked-text';
import { BusinessDays } from '@/components/home/business-days';
import { colorTwin, foods } from './menu-data';
import { SEASON } from '@/lib/season';
import { NewYearOpening } from '@/components/season/newyear-opening';
import { NewYearMotion } from '@/components/season/newyear-motion';
import { Omikuji } from '@/components/season/omikuji';
import { withBase } from '@/lib/base-path';

// Home: a light, photo-led page. A large one-cast-per-slide visual, then the store, a cast excerpt, rules and
// atmosphere, and Misaki. These sections replace the former About / Rule / How to join / Group / Recruit / Misaki pages.
// Images in /home are resized copies of the originals in /cast and /atmosphere (no other edits).

// The local admin owns slide order, visibility and device-specific cropping.
const { settings } = config;
const slides: HeroSlide[] = config.heroSlides.filter(slide => members.some(member => member.id === slide.memberId));
const storePhotos: StorePhoto[] = config.storeSlides;
const castStrip: StripCast[] = settings.castExcerpt.flatMap(id => {
  const member = members.find(item => item.id === id);
  return member?.list ? [{ name: member.name, list: member.list }] : [];
});
const pvId = new URL(links.misakiPv).searchParams.get('v') ?? links.misakiPv.split('/').pop() ?? '';

function More({ href, children, external }: { href: string; children: React.ReactNode; external?: boolean }) {
  return <a className="sx-more" href={withBase(href)} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>{children}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>;
}

export default function Home() {
  return <main className="sx hl">
    <SiteHeader notices={noticeTitles} />
    {SEASON === 'newyear' && <><NewYearOpening /><NewYearMotion /></>}
    {/* Business nights sit in the visual's left panel on PC and directly under it on phones. */}
    <HeroSlider slides={slides} interval={settings.heroInterval} aside={<BusinessDays schedule={schedule} variant="hero" />} />
    <div className="hl-days-strip"><BusinessDays schedule={schedule} variant="strip" /></div>

    {/* Store: one section from the description to the house rules. On PC the photo slider stays in view on the left
        while the text on the right scrolls; on phones it sits after the description. */}
    <section id="about" className="hl-about" aria-labelledby="hl-about-title">
      <h2 id="hl-about-title" className="sx-h2 hl-about-item">店舗紹介</h2>
      <div className="hl-about-item">
        <p>{settings.storeDescription}</p>
        <dl className="hl-facts">{siteFacts.map(([label, value, note]) => <div key={label}><dt>{label}</dt><dd>{value}{note && <small>{note}</small>}</dd></div>)}</dl>
        <div className="hl-links"><More href={links.vrchat} external>VRChatグループ</More></div>
      </div>
      <div className="hl-about-aside"><StoreSlider photos={storePhotos} note={settings.storeNote} interval={settings.storeInterval} /></div>
      <div className="hl-about-item">
        <h3 className="sx-h3">参加方法</h3>
        <p className="sx-note">{settings.joinDescription}</p>
        <h4 className="hl-h4">1. リクイン制の場合</h4>
        <ol className="hl-steps">{joinSteps.map(([title, body, href, label]) => <li key={title}>
          <b>{title}</b>
          <p>{body}</p>
          {href && <More href={href} external>{label}</More>}
        </li>)}</ol>
        <p className="hl-join-late">途中入場も可能です。</p>
        <h4 className="hl-h4">2. JOIN制の場合</h4>
        <p className="hl-join-body">{joinOpen}途中入場も可能です。</p>
        <p className="sx-note">※{joinNote}</p>
      </div>
      <div id="rule" className="hl-about-item">
        <h3 className="sx-h3">禁止事項</h3>
        <p className="sx-note">皆様に安心してイベントを楽しんでいただくため、以下のルールをお守りください。</p>
        <ol className="hl-rules">{houseRules.map((rule) => <li key={rule}>{rule}</li>)}</ol>
      </div>
      <div className="hl-about-item">
        <h3 className="sx-h3">キャスト・スタッフ募集</h3>
        <dl className="hl-table">
          <div><dt>スタッフ</dt><dd>{recruitment.staff ? '募集中（公式Xから応募）' : '現在は募集していません'}</dd></div>
          <div><dt>キャスト</dt><dd>{recruitment.cast ? <>募集中（<a href={withBase(recruitment.castApplicationUrl)}>応募はこちら</a>）</> : '現在は募集していません'}</dd></div>
        </dl>
        <div className="hl-links"><More href={links.x} external>公式Xでお問い合わせ</More></div>
      </div>
    </section>

    <section id="cast" className="hl-cast" aria-labelledby="hl-cast-title">
      <div className="hl-cast-head">
        <h2 id="hl-cast-title" className="sx-h2">メンバー紹介</h2>
        <More href="/cast">全員を見る（{members.length}名）</More>
      </div>
      <CastStrip casts={castStrip} />
    </section>

    {SEASON === 'newyear' && <Omikuji
      colors={colorTwin.colors}
      foods={foods.map((item) => item.name)}
      casts={members.flatMap((member) => (member.list ? [{ name: member.name, photo: member.list.pc }] : []))}
    />}

    {/* Latest notices, cut short; the full text is on /news. */}
    <section id="news" className="hl-news" aria-labelledby="hl-news-title">
      <div className="hl-news-head">
        <h2 id="hl-news-title" className="sx-h2">お知らせ</h2>
        {notices.length > 0 && <More href="/news">一覧を見る</More>}
      </div>
      {notices.length ? <ul className="hl-news-list">{notices.slice(0, 3).map((notice) => <li key={notice.id}>
        <a href={withBase(`/news#${noticeAnchor(notice)}`)}>
          {notice.date && <time dateTime={notice.date}>{newsDate(notice.date)}</time>}
          <b>{notice.title}</b>
          <span>{cutNotice(notice.content)}</span>
          <i>続きを読む</i>
        </a>
      </li>)}</ul> : <p className="sx-note">現在お知らせはありません。</p>}
    </section>

    {/* Menu, text only: カラーツイン and the food; everything else (with photos) is on /menu. */}
    <section id="menu" className="hl-menu" aria-labelledby="hl-menu-title">
      <div className="hl-menu-head">
        <h2 id="hl-menu-title" className="sx-h2">メニュー</h2>
        <More href="/menu">メニューを見る</More>
      </div>
      <div className="hl-menu-body">
        <div className="hl-menu-col">
          <h3>{colorTwin.name}</h3>
          <p>{colorTwin.lead}</p>
          <ul className="hl-menu-colors" aria-label="選べる色">{colorTwin.colors.map((color) => <li key={color.name}><i style={{ background: color.hex }} />{color.name}</li>)}</ul>
        </div>
        <div className="hl-menu-col">
          <h3>フード</h3>
          <ul className="hl-menu-list">{foods.map((item) => <li key={item.name}>{item.name}</li>)}</ul>
        </div>
      </div>
    </section>

    <section id="misaki" className="hl-misaki" aria-labelledby="hl-misaki-title">
      <div className="hl-misaki-text">
        <h2 id="hl-misaki-title" className="sx-h2">Misakiについて</h2>
        <p style={{ whiteSpace: 'pre-line' }}>{settings.misakiDescription}</p>
        <dl className="hl-table">
          <div><dt>Created by</dt><dd>{settings.createdBy}</dd></div>
          <div><dt>Designed by</dt><dd><a href={links.designer} target="_blank" rel="noreferrer">{settings.designerName}</a></dd></div>
        </dl>
        <div className="hl-links">
          <More href={links.misaki} external>BOOTHで見る</More>
          <More href={links.misakiPv} external>YouTubeで見る</More>
          <More href={links.vision} external>VISION TOKYO</More>
        </div>
      </div>
      <figure className="hl-misaki-film">
        <div><iframe src={`https://www.youtube.com/embed/${encodeURIComponent(pvId)}?rel=0&playsinline=1`} title="海咲 -Misaki- 公式プロモーションPV（Long Ver.）" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" loading="lazy" /></div>
        <figcaption>{settings.pvCaption}</figcaption>
      </figure>
    </section>

    <SiteFooter />
  </main>;
}
