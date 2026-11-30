'use client';
import { useEffect } from 'react';
import { withBase } from '@/lib/base-path';

// Former pages now live as sections of the home (or as the cast list). Their URLs forward there.
export function Redirect({ to: path }: { to: string }) {
  const to = withBase(path);
  useEffect(() => { window.location.replace(to); }, [to]);
  return <main style={{ padding: 40, fontSize: 14 }}>
    <meta httpEquiv="refresh" content={`0;url=${to}`} />
    <p>このページは移動しました。<a href={to}>移動先を開く</a></p>
  </main>;
}
