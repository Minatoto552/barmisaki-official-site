import { Redirect } from '@/components/site/redirect';

// Former /news/detail page: notices are now listed in full at /news.
export const metadata = { title: 'BarMisaki', robots: { index: false } };

export default function Page() {
  return <Redirect to="/news" />;
}
