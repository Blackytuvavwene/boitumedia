/**
 * SvelteKit Server Hooks — Caching, Compression Hints & Security Headers
 *
 * Intercepts all server-rendered and API responses to attach:
 * 1. Aggressive immutable caching for fingerprinted bundles and static media.
 * 2. Stale-While-Revalidate (SWR) caching for HTML pages to improve TTFB.
 * 3. Hardened security headers for Best Practices & browser protection.
 */
import type { Handle } from '@sveltejs/kit';

/** File extensions treated as long-lived static assets. */
const STATIC_ASSET_EXTENSIONS = [
	'.jpg',
	'.jpeg',
	'.png',
	'.webp',
	'.avif',
	'.svg',
	'.ico',
	'.woff2',
	'.css',
	'.js',
	'.webmanifest'
];

export const handle: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	const pathname = event.url.pathname;

	// 1. Long-lived immutable caching for Vite-hashed bundles and static media assets
	const isImmutableAsset =
		pathname.startsWith('/_app/immutable/') ||
		STATIC_ASSET_EXTENSIONS.some((ext) => pathname.endsWith(ext));

	if (isImmutableAsset) {
		response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
	} else if (!response.headers.has('Cache-Control')) {
		// 2. HTML/SSR routes: 1h browser cache, 24h CDN cache, 7d stale-while-revalidate
		response.headers.set(
			'Cache-Control',
			'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800'
		);
	}

	// Ensure proxies/CDNs cache compressed variants (gzip/brotli) separately
	if (!response.headers.has('Vary')) {
		response.headers.set('Vary', 'Accept-Encoding');
	}

	// 3. Security & Privacy Headers
	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('X-Frame-Options', 'DENY');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	response.headers.set(
		'Permissions-Policy',
		'camera=(), microphone=(), geolocation=(), interest-cohort=()'
	);

	return response;
};
