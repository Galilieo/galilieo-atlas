import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { siteConfig } from './src/config/site.ts';

export default defineConfig({
  site: siteConfig.url,
  output: 'static',
  markdown: {
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false },
  },
  build: {
    format: 'directory',
  },
  integrations: [mdx(), sitemap()],
  vite: {
    build: {
      // Keep standard blur in Chromium and the prefixed fallback in older Safari.
      cssTarget: ['chrome107', 'edge107', 'firefox104', 'safari16'],
    },
  },
});
