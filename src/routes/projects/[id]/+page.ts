/**
 * Prerender all `/projects/[id]` case study routes at build time.
 *
 * `entries()` enumerates every project slug from `src/lib/data/projects.ts`
 * so SvelteKit generates static, pre-compressed HTML for every case study
 * without requiring runtime SSR on each request.
 */
import { projects } from '$lib/data/projects';
import type { EntryGenerator } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => {
	return projects.map((project) => ({ id: project.id }));
};
