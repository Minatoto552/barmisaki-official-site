import { Redirect } from '@/components/site/redirect';

// Former /rule page: its content is now at /#rule.
export const metadata = { title: 'BarMisaki', robots: { index: false } };

export default function Page() {
  return <Redirect to="/#rule" />;
}
