import fs from 'node:fs';

// The tools on the homepage, one tab per group: a line about the group, then [tool, what it is for].
export type Tool = [name: string, use: string];
export const essentials: Record<string, { about: string; items: Tool[] }> = {
  'Websites': { about: 'The frameworks, CMSs and shops I build on.', items: [['React', 'Interfaces'], ['Next.js', 'React websites'], ['Astro', 'Fast static sites'], ['TypeScript', 'Safer JavaScript'], ['Tailwind CSS', 'Styling'], ['Node.js', 'Servers and APIs'], ['WordPress', 'Content sites'], ['Elementor', 'WordPress pages'], ['Shopify', 'Online stores'], ['WooCommerce', 'WordPress shops'], ['PHP', 'WordPress code'], ['Python', 'Scripts and data']] },
  'SEO': { about: 'Crawlers, keyword tools and the data I report from.', items: [['Search Console', 'Indexing and queries'], ['Google Analytics', 'Traffic and goals'], ['Semrush', 'Keywords and audits'], ['Ahrefs', 'Backlinks'], ['Screaming Frog', 'Site crawls'], ['Surfer SEO', 'Content briefs'], ['Rank Math', 'WordPress SEO'], ['Yoast SEO', 'WordPress SEO'], ['PageSpeed Insights', 'Core Web Vitals'], ['Keyword Planner', 'Search volume'], ['Tag Manager', 'Tracking tags'], ['Similarweb', 'Competitor traffic']] },
  'Design': { about: 'Interfaces, graphics, motion and 3D.', items: [['Figma', 'Interface design'], ['Photoshop', 'Photo editing'], ['Illustrator', 'Logos and icons'], ['Canva', 'Social graphics'], ['Adobe XD', 'Prototypes'], ['After Effects', 'Motion graphics'], ['Premiere Pro', 'Video editing'], ['Blender', '3D models'], ['LottieFiles', 'Light animations'], ['Framer', 'Interactive pages'], ['GSAP', 'Scroll animation'], ['Three.js', 'WebGL 3D']] },
  'Cloud and automation': { about: 'Hosting, data and the workflows that save you time.', items: [['Vercel', 'Hosting'], ['Cloudflare', 'CDN and DNS'], ['AWS', 'Cloud services'], ['Docker', 'Containers'], ['GitHub', 'Code and deploys'], ['Supabase', 'Database and login'], ['Firebase', 'App backend'], ['OpenAI', 'AI features'], ['Claude', 'AI features'], ['Zapier', 'Automations'], ['Make', 'Workflows'], ['n8n', 'Self-hosted workflows']] },
};

// The full list, by area, for the tech stack page.
export const stack: { name: string; items: string[] }[] = [
  { name: 'Programming languages', items: ['Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'C#', 'PHP', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin', 'Dart', 'R', 'Scala', 'Perl', 'MATLAB', 'Julia'] },
  { name: 'Frontend development', items: ['React', 'Next.js', 'Vue.js', 'Svelte', 'Angular', 'Astro', 'Tailwind CSS', 'Bootstrap', 'Material UI', 'Chakra UI', 'Ant Design', 'Semantic UI'] },
  { name: 'Backend development', items: ['Node.js', 'Express', 'Django', 'Flask', 'FastAPI', 'Laravel', 'Ruby on Rails', 'Spring Boot', 'NestJS', 'Symfony', 'ASP.NET and .NET'] },
  { name: 'Databases', items: ['MySQL', 'PostgreSQL', 'MongoDB', 'SQLite', 'Oracle', 'SQL Server', 'MariaDB', 'Redis', 'Firebase', 'Supabase', 'InfluxDB', 'Cassandra'] },
  { name: 'Build tools', items: ['Webpack', 'Vite', 'Parcel', 'Rollup', 'esbuild', 'Babel', 'Gulp', 'Grunt', 'Sass', 'Less', 'PostCSS', 'Stylus'] },
  { name: 'Development tools', items: ['Git', 'GitHub', 'GitLab', 'Bitbucket', 'Docker', 'Kubernetes', 'VS Code', 'Sublime Text', 'IntelliJ IDEA', 'Cursor', 'Neovim', 'Codeium'] },
  { name: 'SEO and marketing', items: ['Google Analytics', 'Search Console', 'Ahrefs', 'Semrush', 'Ubersuggest', 'Keywords Everywhere', 'Moz', 'Screaming Frog', 'Surfer SEO', 'Rank Math', 'Yoast SEO', 'AnswerThePublic'] },
  { name: 'Keyword research', items: ['Keyword Planner', 'Ahrefs', 'Semrush', 'Ubersuggest', 'Moz', 'Similarweb', 'KWFinder', 'KeywordTool.io', 'AlsoAsked', 'AnswerThePublic', 'Google Trends'] },
  { name: 'Cloud and hosting', items: ['AWS', 'Google Cloud', 'Azure', 'Cloudflare', 'DigitalOcean', 'Vercel', 'Netlify', 'Firebase Hosting', 'Heroku', 'Render', 'Railway', 'Fly.io'] },
  { name: 'Analytics and tracking', items: ['Google Analytics 4', 'Tag Manager', 'Hotjar', 'Mixpanel', 'Matomo', 'Microsoft Clarity', 'Plausible', 'Fathom', 'Heap', 'Amplitude', 'Segment'] },
  { name: 'Design and UI/UX', items: ['Figma', 'Adobe XD', 'Sketch', 'InVision', 'Canva', 'Photoshop', 'Illustrator', 'Premiere Pro', 'After Effects', 'Blender', 'DaVinci Resolve', 'LottieFiles'] },
  { name: 'Content and productivity', items: ['Notion', 'Obsidian', 'Evernote', 'Notepad++', 'Grammarly', 'QuillBot', 'Google Docs', 'Google Sheets', 'Google Slides', 'Microsoft Word', 'Trello', 'Asana'] },
  { name: 'WordPress and SEO plugins', items: ['WordPress', 'Yoast SEO', 'Rank Math', 'All in One SEO', 'SEOPress', 'Jetpack', 'Elementor', 'Divi', 'WP Rocket', 'WPML', 'TranslatePress', 'Really Simple SSL'] },
  { name: 'Browsers and speed tools', items: ['Chrome', 'Firefox', 'Edge', 'Safari', 'Brave', 'Opera', 'Chrome DevTools', 'Lighthouse', 'WebPageTest', 'PageSpeed Insights', 'GTmetrix', 'Pingdom'] },
  { name: 'APIs and integrations', items: ['Google Maps', 'OpenAI', 'Anthropic', 'Stripe', 'PayPal', 'Twilio', 'SendGrid', 'Mailchimp', 'Plaid', 'tawk.to', 'Intercom'] },
  { name: 'Automation and workflow', items: ['Zapier', 'Make', 'n8n', 'Pabbly Connect', 'IFTTT', 'Tasker', 'AutoHotkey', 'Power Automate', 'Short.io', 'Bitly', 'Rebrandly', 'Tines'] },
  { name: 'Data and business intelligence', items: ['Google Sheets', 'Excel', 'Power BI', 'Tableau', 'Looker Studio', 'Metabase', 'Redash', 'Superset', 'Apache Spark', 'Databricks', 'BigQuery'] },
  { name: 'Design resources', items: ['Unsplash', 'Pexels', 'Pixabay', 'Freepik', 'Flaticon', 'Iconfinder', 'Dribbble', 'Behance', 'Font Awesome', 'Google Fonts', 'Adobe Fonts', 'Icons8'] },
  { name: 'Frameworks and libraries', items: ['jQuery', 'React Query', 'Redux', 'Zustand', 'TanStack', 'D3.js', 'Three.js', 'GSAP', 'Framer', 'Alpine.js', 'Chart.js', 'Leaflet'] },
  { name: 'Customer and team tools', items: ['tawk.to', 'Hotjar', 'Crazy Egg', 'Lucky Orange', 'Typeform', 'MailPoet', 'Calendly', 'Airtable', 'ClickUp', 'monday.com', 'Buffer'] },
];
export const total = new Set([...stack.flatMap((a) => a.items), ...Object.values(essentials).flatMap((g) => g.items.map((t) => t[0]))].map((t) => t.replace(' 4', ''))).size;

// A logo is public/logos/<name>.svg or .webp. "C++" is cpp, "C#" is csharp, spaces and dots become dashes.
const files = fs.readdirSync('public/logos');
export function logo(name: string) {
  const slug = name.toLowerCase().replace('++', 'pp').replace('#', 'sharp').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const file = files.find((f) => f === slug + '.svg' || f === slug + '.webp');
  if (!file) throw new Error(`No logo for "${name}". Add public/logos/${slug}.svg or .webp`);
  return '/logos/' + file;
}
