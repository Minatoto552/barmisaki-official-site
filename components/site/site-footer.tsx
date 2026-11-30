import { links } from '@/app/content-data';
import { siteMenu } from './menu';
import { withBase } from '@/lib/base-path';

export function SiteFooter() {
  return <footer className="sx-footer">
    <a className="sx-logo" href={withBase('/')} aria-label="BAR MISAKI ホーム"><span aria-hidden="true" /></a>
    <nav aria-label="フッターメニュー"><ul>{siteMenu.map((item) => <li key={item.href}><a href={withBase(item.href)}>{item.label}</a></li>)}</ul></nav>
    <ul className="sx-footer-links">
      <li><a href={links.x} target="_blank" rel="noreferrer">X（@BarMisaki_VRC）</a></li>
      <li><a href={links.vrchat} target="_blank" rel="noreferrer">VRChatグループ</a></li>
    </ul>
    <small>© BarMisaki</small>
  </footer>;
}
