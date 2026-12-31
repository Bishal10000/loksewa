import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function SeoHead() {
  const { pathname } = useLocation();

  useEffect(() => {
    const pageMap = window.__LOKSEWA_SEO__ ?? {};
    const key = pathname.replace(/\/+$/, '') || '/';
    const metadata = pageMap[key];

    if (!metadata) {
      document.title = 'Page not found | LokSewa Pathshala';
      return;
    }

    document.title = metadata.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', metadata.description);
    document.querySelector('meta[name="robots"]')?.setAttribute('content', metadata.robots);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', metadata.canonical);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', metadata.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', metadata.description);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', metadata.canonical);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', metadata.title);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', metadata.description);
  }, [pathname]);

  return null;
}
