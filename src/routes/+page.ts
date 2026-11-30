/**
 * Prerender the homepage at build time into static, pre-compressed HTML
 * so `adapter-node` serves `/` directly with near-zero TTFB.
 */
export const prerender = true;
