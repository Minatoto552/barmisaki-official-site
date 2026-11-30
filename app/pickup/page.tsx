import { Redirect } from '@/components/site/redirect';

// Former /pickup page: its content is now at /cast.
export const metadata = { title: 'BarMisaki', robots: { index: false } };

export default function Page() {
  return <Redirect to="/cast" />;
}
