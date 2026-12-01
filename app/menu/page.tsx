import type { Metadata } from 'next';
import '@/components/site/site.css';
import './menu.css';
import { noticeTitles } from '../site';
import { SiteHeader } from '@/components/site/site-header';
import { SiteFooter } from '@/components/site/site-footer';
import { ColorTwin } from '@/components/menu/color-twin';
import { colorTwin, foods, juices, type MenuItem } from '../menu-data';
import { withBase } from '@/lib/base-path';

export const metadata: Metadata = { title: 'メニュー | BarMisaki', description: 'BarMisakiのドリンク・フードメニューです。' };

const sections = [
  { id: 'color-twin', label: 'カラーツイン' },
  { id: 'juice', label: 'ジュース' },
  { id: 'food', label: 'フード' },
  { id: 'original', label: 'オリジナルカクテル' },
];

function Item({ item, note }: { item: MenuItem; note?: string }) {
  return <li className="mn-item">
    <span className="mn-photo">{item.photo && <img src={withBase(item.photo)} alt={item.name} loading="lazy" />}</span>
    <span className="mn-name">{item.name}</span>
    {item.temperature && <span className="mn-tags"><i>HOT</i><i>ICE</i></span>}
    {note && <span className="mn-note">{note}</span>}
  </li>;
}

// Menu: カラーツイン first (the house custom cocktail, with a preview), then juice, food and the cast's original cocktails.
export default function Page() {
  return <main className="sx mn">
    <SiteHeader notices={noticeTitles} current="menu" />
    <div className="mn-head">
      <h1 className="sx-h1">メニュー</h1>
      <nav aria-label="メニューの種類"><ul>{sections.map((section) => <li key={section.id}><a href={`#${section.id}`}>{section.label}</a></li>)}</ul></nav>
    </div>

    <section id="color-twin" className="mn-twin" aria-labelledby="mn-twin-title">
      <div className="mn-twin-text">
        <h2 id="mn-twin-title" className="sx-h2">{colorTwin.name}</h2>
        <p>{colorTwin.lead}</p>
        <dl className="mn-twin-spec">
          <div><dt>色</dt><dd>{colorTwin.colors.map((color) => color.name).join('・')}から2色</dd></div>
          {colorTwin.options.map((option) => <div key={option}><dt>{option}</dt><dd>あり／なし</dd></div>)}
          <div><dt>組み合わせ</dt><dd>全{colorTwin.patterns}通り</dd></div>
        </dl>
      </div>
      <ColorTwin colors={colorTwin.colors} options={colorTwin.options} />
    </section>

    <section id="juice" className="mn-block" aria-labelledby="mn-juice-title">
      <div className="mn-block-head">
        <h2 id="mn-juice-title" className="sx-h2">ジュース</h2>
        <p className="sx-note">いちごみるく・抹茶ラテは、ホット／アイスをお選びいただけます。</p>
      </div>
      <ul className="mn-grid">{juices.map((item) => <Item key={item.name} item={item} />)}</ul>
    </section>

    <section id="food" className="mn-block" aria-labelledby="mn-food-title">
      <div className="mn-block-head"><h2 id="mn-food-title" className="sx-h2">フード</h2></div>
      <ul className="mn-grid">{foods.map((item) => <Item key={item.name} item={item} />)}</ul>
    </section>

    <section id="original" className="mn-block mn-original" aria-labelledby="mn-original-title">
      <div className="mn-block-head"><h2 id="mn-original-title" className="sx-h2">オリジナルカクテル</h2></div>
      {/* Each card: a cast member beside a speech bubble that introduces the drink. */}
      <ul className="mn-guides">
        <li className="mn-guide">
          <span className="mn-guide-figure"><img src={withBase('/menu/guide-original.webp')} alt="" width={850} height={970} loading="lazy" /></span>
          <div className="mn-bubble">
            <h3>オリジナルカクテル</h3>
            <p>キャストが考案したオリジナルカクテルです。</p>
          </div>
        </li>
        <li className="mn-guide is-reverse">
          <span className="mn-guide-figure"><img src={withBase('/menu/guide-staff.webp')} alt="" width={470} height={840} loading="lazy" /></span>
          <div className="mn-bubble">
            <h3>スタッフオリジナルカクテル</h3>
            <p>担当スタッフが、精一杯お作りします。</p>
          </div>
        </li>
      </ul>
    </section>

    <aside className="mn-notes" aria-label="メニューについてのご注意">
      <ul>
        <li>期間限定メニューなどは掲載していません。メニューの詳細は、キャストまでお尋ねください。</li>
        <li>メニューは変更になる場合があります。また、店舗によってご提供できる商品が異なります。</li>
      </ul>
    </aside>

    <SiteFooter />
  </main>;
}
