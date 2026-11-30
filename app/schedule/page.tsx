import { Redirect } from '@/components/site/redirect';

// Former /schedule page: its content is now at /#about.
export const metadata = { title: 'BarMisaki', robots: { index: false } };

export default function Page() {
  return <Redirect to="/#about" />;
}
