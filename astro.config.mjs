import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
// Static site; the few on-demand routes (share-link previews) run as Vercel functions.
export default defineConfig({ site: 'https://innings.site', trailingSlash: 'always', build: { format: 'directory' }, adapter: vercel() });
