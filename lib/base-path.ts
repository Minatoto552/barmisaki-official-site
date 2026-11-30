// The site can be published under a sub-path (GitHub Pages: /barmisaki-official-site). Next adds it to its own
// files; site paths written by hand ("/cast", "/home/x.webp") go through these helpers. Empty locally.
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const withBase = (path: string) => (path.startsWith('/') && !path.startsWith('//') ? `${BASE_PATH}${path}` : path);

// "a.webp 900w, b.webp 1600w"
export const withBaseSet = (srcSet: string) => srcSet.split(',').map((part) => withBase(part.trim())).join(', ');
