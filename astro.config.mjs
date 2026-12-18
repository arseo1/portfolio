// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://portfolio-zjdu.vercel.app',
  // Matches vercel.json, so canonicals, the sitemap and live URLs all agree.
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
});
