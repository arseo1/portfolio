export const site = {
  url: 'https://portfolio-zjdu.vercel.app',
  brand: 'AR Digital',
  person: 'Abdul Rehman',
  email: 'arseo.0222@gmail.com',
  // Add full profile URLs here. They appear in the footer and in the schema once set.
  socials: [] as { label: string; url: string }[],
  // Digits only, with country code. Adds a WhatsApp button to the contact page once set.
  whatsapp: '',
  // Shows an "Available for new projects" dot in the footer. Set to false when you are fully booked.
  available: true,
};

// Real client reviews only. The homepage reviews section appears once at least one is added.
export const testimonials: { quote: string; name: string; role: string; country: string; stars: number }[] = [];

// The About page timeline, oldest first. Add real jobs, projects and dates here; `when` can be a year or a range.
export const journey: { when: string; title: string; text: string }[] = [
  { when: 'Where it began', title: 'Curious about Google', text: 'I wanted to know how Google decides which websites to show, and why some pages always win.' },
  { when: 'Next', title: 'Learning to code', text: 'So many answers were hiding in the code that I learned to build websites myself.' },
  { when: 'Then', title: 'Websites and SEO together', text: 'I started doing both jobs: designing and building the website, then doing the SEO that helps people find it.' },
  { when: 'Today', title: 'Running AR Digital', text: 'Web development, technical SEO, on-page and off-page SEO, guest posting and digital marketing, all from one person.' },
];

export const nav = [
  { label: 'Services', href: '/services' },
  { label: 'Work', href: '/portfolio' },
  { label: 'Tech stack', href: '/tech-stack' },
  { label: 'About', href: '/about' },
  { label: 'Blog', href: '/blog' },
];

// The gallery. Add client work here: put a full-page screenshot in src/assets/work and name it in img.
// tone colours the homepage section behind it.
export const work = [
  { name: 'Crumb & Co.', domain: 'crumbandco.example', img: 'bakery', tone: '#6b3a1c', href: '/concepts/bakery.html', text: 'Bakery. Concept design' },
  { name: 'Ledgerly', domain: 'ledgerly.example', img: 'saas', tone: '#2c2f6b', href: '/concepts/saas.html', text: 'Invoicing software. Concept design' },
  { name: 'Brightside Dental', domain: 'brightsidedental.example', img: 'dental', tone: '#12585a', href: '/concepts/dental.html', text: 'Dental clinic. Concept design' },
  { name: 'Halden Homes', domain: 'haldenhomes.example', img: 'homes', tone: '#7a3d2e', href: '/concepts/homes.html', text: 'Home builder. Concept design' },
];

export const posts = [
  { href: '/blog/title-tag-length', title: 'Title tag length in pixels, with a free tester', summary: 'Why 60 characters is only a rough guide, and how to write titles that survive the cut.', date: '2026-12-12' },
  { href: '/blog/canonical-tag-trailing-slash', title: 'Fix canonical tags that disagree with your sitemap', summary: 'How one extra slash sends Google mixed signals, and the settings that fix it.', date: '2026-12-12' },
];

export const webPackages = [
  { name: 'Starter', price: '$200', for: 'A first website for a small business or personal brand', items: ['Up to 5 pages', 'Responsive design', 'Basic SEO setup', 'Contact form', 'CMS integration', '1 month of support'] },
  { name: 'Professional', price: '$350', for: 'A growing business that sells or books online', items: ['Up to 15 pages', 'Custom animation', 'Advanced SEO and analytics', 'E-commerce ready', 'API integrations', '3 months of support'] },
  { name: 'Enterprise', price: 'Custom', for: 'A large build with its own rules and systems', items: ['Unlimited pages', 'Custom architecture', 'CI/CD pipeline', 'Security hardening', 'Load testing', 'Priority support'] },
];

export const postPackages = [
  { name: 'Basic', price: '$149', for: '1 guest post, to try the process', items: ['Site with DA 50+', '1,000+ word article', 'Delivered in 7 to 10 days', 'Placement report'] },
  { name: 'Standard', price: '$599', for: '5 guest posts across different sites', items: ['Sites with DA 50 to 70', '1,000+ word articles', 'Delivered in 14 to 21 days', 'Anchor text plan'] },
  { name: 'Premium', price: '$999', for: '10 guest posts for a full campaign', items: ['Sites with DA 60 to 80+', '1,500+ word articles', 'Delivered in 21 to 30 days', 'Priority outreach'] },
];
