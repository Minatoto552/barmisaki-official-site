import type { NextConfig } from 'next';

// NEXT_PUBLIC_BASE_PATH is set only for the GitHub Pages build (/barmisaki-official-site); see lib/base-path.ts.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  output: 'export',
  basePath,
};

export default nextConfig;
