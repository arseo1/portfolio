// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://ardigital.dev',
  // Matches vercel.json, so canonicals, the sitemap and live URLs all agree.
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
});
