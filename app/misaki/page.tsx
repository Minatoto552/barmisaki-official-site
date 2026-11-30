import { Redirect } from '@/components/site/redirect';

// Former /misaki page: its content is now at /#misaki.
export const metadata = { title: 'BarMisaki', robots: { index: false } };

export default function Page() {
  return <Redirect to="/#misaki" />;
}
