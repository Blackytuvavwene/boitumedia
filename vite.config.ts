/**
 * Vite & Vitest Configuration
 *
 * - Tailwind CSS v4 Vite plugin compiles utility classes on demand with minimal CSS output.
 * - `cssCodeSplit: true` splits route-specific styles so pages only download CSS they need.
 * - `assetsInlineLimit: 4096` inlines tiny assets (< 4 KB) as data URIs to save HTTP round-trips.
 */
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [tailwindcss(), sveltekit()],
	build: {
		cssCodeSplit: true,
		assetsInlineLimit: 4096
	},
	test: {
		include: ['src/**/*.{test,spec}.{js,ts}']
	}
});
