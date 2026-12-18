import fs from 'node:fs';

// The tools I actually use, in four groups. Each group is one orbit on the homepage and the tech stack page, inner to outer.
export type Tool = [name: string, use: string];
export const groups: { name: string; about: string; items: Tool[] }[] = [
  { name: 'Search data', about: 'Where the numbers come from: queries, traffic and demand.', items: [['Search Console', 'Indexing and queries'], ['Google Analytics', 'Traffic and goals'], ['Tag Manager', 'Tracking tags'], ['Keyword Planner', 'Search volume'], ['Google Trends', 'Seasonal demand'], ['Looker Studio', 'Client reports'], ['Microsoft Clarity', 'Heatmaps and recordings'], ['Hotjar', 'Visitor behaviour']] },
  { name: 'SEO tools', about: 'Audits, keywords, backlinks and on-page checks.', items: [['Semrush', 'Keywords and audits'], ['Ahrefs', 'Backlinks'], ['Screaming Frog', 'Site crawls'], ['Surfer SEO', 'Content briefs'], ['Rank Math', 'WordPress SEO'], ['Yoast SEO', 'WordPress SEO'], ['PageSpeed Insights', 'Core Web Vitals'], ['Lighthouse', 'Speed audits'], ['Moz', 'Domain authority'], ['Similarweb', 'Competitor traffic'], ['Ubersuggest', 'Keyword ideas'], ['Keywords Everywhere', 'Volumes in the browser'], ['AlsoAsked', 'People Also Ask'], ['AnswerThePublic', 'Question research'], ['GTmetrix', 'Speed tests'], ['WebPageTest', 'Deep speed tests']] },
  { name: 'Websites', about: 'The CMSs, shops and frameworks I build on.', items: [['WordPress', 'Content sites'], ['Elementor', 'WordPress pages'], ['WooCommerce', 'WordPress shops'], ['Shopify', 'Online stores'], ['Astro', 'Fast static sites'], ['Next.js', 'React websites'], ['React', 'Interfaces'], ['TypeScript', 'Safer JavaScript'], ['Tailwind CSS', 'Styling'], ['PHP', 'WordPress code'], ['JavaScript', 'Interactive pages'], ['Node.js', 'Servers and tooling'], ['Vite', 'Fast builds'], ['WP Rocket', 'WordPress speed']] },
  { name: 'Design, hosting and AI', about: 'Design, motion, hosting and the AI behind smart features.', items: [['Figma', 'Interface design'], ['Photoshop', 'Photo editing'], ['Illustrator', 'Logos and icons'], ['Canva', 'Social graphics'], ['GSAP', 'Scroll animation'], ['Three.js', 'WebGL 3D'], ['Vercel', 'Hosting'], ['Cloudflare', 'CDN and DNS'], ['GitHub', 'Code and deploys'], ['Supabase', 'Database and login'], ['OpenAI', 'AI features'], ['Claude', 'AI features'], ['Netlify', 'Hosting'], ['VS Code', 'Code editor'], ['Cursor', 'AI code editor'], ['Zapier', 'Automations']] },
];
export const total = groups.reduce((n, g) => n + g.items.length, 0);
const all = new Map(groups.flatMap((g) => g.items));
export const pick = (names: string[]): Tool[] => names.map((n) => [n, all.get(n)!]);

// A logo is public/logos/<name>.svg or .webp. "C++" is cpp, "C#" is csharp, spaces and dots become dashes.
const files = fs.readdirSync('public/logos');
export function logo(name: string) {
  const slug = name.toLowerCase().replace('++', 'pp').replace('#', 'sharp').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const file = files.find((f) => f === slug + '.svg' || f === slug + '.webp');
  if (!file) throw new Error(`No logo for "${name}". Add public/logos/${slug}.svg or .webp`);
  return '/logos/' + file;
}
