import { site, posts } from '../data/site';
import { services } from '../data/services';

// Built from the same data as the pages, so it can't drift away from them.
export const GET = () => {
  const paths = ['/', '/services', ...services.map((s) => `/services/${s.slug}`), '/portfolio', '/tech-stack', '/about', '/blog', '/contact', '/privacy-policy', '/terms-of-service', '/disclaimer'];
  const entry = (path: string, date?: string) => `<url><loc>${new URL(path, site.url).href}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</url>`;
  const body = [...paths.map((p) => entry(p)), ...posts.map((p) => entry(p.href, p.date))].join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
