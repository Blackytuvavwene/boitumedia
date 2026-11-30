/**
 * SvelteKit Configuration (`svelte.config.js`)
 *
 * Performance & Deployment Settings:
 * - Uses `@sveltejs/adapter-node` with `precompress: true` so static assets and
 *   prerendered HTML routes are pre-compressed into `.br` (Brotli) and `.gz` (Gzip)
 *   at build time, eliminating per-request CPU compression overhead and reducing transfer size.
 * - `prerender.handleHttpError: 'warn'` allows build-time prerendering of all valid
 *   portfolio routes even when placeholder footer links (`/privacy`, `/terms`) do not
 *   yet have dedicated route files.
 */
import { preprocessMeltUI, sequence } from '@melt-ui/pp';
import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: sequence([vitePreprocess(), preprocessMeltUI()]),
	kit: {
		adapter: adapter({
			precompress: true
		}),
		prerender: {
			handleHttpError: 'warn'
		}
	}
};

export default config;
