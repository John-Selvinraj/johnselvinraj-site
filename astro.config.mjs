import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Set IMAGE_CDN in your .env (or Cloudflare Pages env vars) to the R2 custom
// domain once you've uploaded images, e.g. https://cdn.johnselvinraj.com
// Leaving it unset falls back to /images/ served from the site itself.
export default defineConfig({
  site: 'https://johnselvinraj.com',
  trailingSlash: 'always',
  // The /concepts/ drafts are kept out of search.
  integrations: [sitemap({ filter: (page) => !page.includes('/concepts/') })],
  build: {
    format: 'directory',
  },
  // Pages are fetched on hover. Rendering them ahead too (clientPrerender) made Chrome flash blank during page transitions.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  vite: {
    define: {
      'import.meta.env.PUBLIC_IMAGE_CDN': JSON.stringify(process.env.PUBLIC_IMAGE_CDN || ''),
    },
  },
});
