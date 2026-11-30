/**
 * Reactive Theme Store (Svelte 5 Runes)
 *
 * Manages light/dark/system theme preference with `localStorage` persistence.
 * Initial paint theme is applied synchronously in `src/app.html` to eliminate
 * Flash of Unstyled Content (FOUC); this store keeps runtime toggles, DOM
 * classes, and the browser `<meta name="theme-color">` tag synchronized.
 */
import type { Theme } from '$lib/types/theme';

class ThemeState {
	/** User-selected theme preference (`'light'`, `'dark'`, or `'system'`). */
	theme: Theme = $state('light');
	/** Effective rendered palette after resolving `'system'` against OS preference. */
	resolvedTheme: 'light' | 'dark' = $state('light');

	constructor() {
		if (typeof window !== 'undefined') {
			const stored = localStorage.getItem('theme');
			if (stored === 'light' || stored === 'dark' || stored === 'system') {
				this.theme = stored;
			} else {
				this.theme = 'light';
			}
			this.updateResolvedTheme();
			this.applyTheme();
		}
	}

	/** Persist a new theme selection and immediately apply it to the document. */
	setTheme(newTheme: Theme) {
		this.theme = newTheme;
		if (typeof window !== 'undefined') {
			localStorage.setItem('theme', newTheme);
			this.updateResolvedTheme();
			this.applyTheme();
		}
	}

	/** Compute `resolvedTheme` based on explicit selection or OS color-scheme. */
	updateResolvedTheme() {
		if (this.theme === 'system') {
			this.resolvedTheme = this.getSystemTheme();
		} else {
			this.resolvedTheme = this.theme;
		}
	}

	/** Query the operating system's preferred color scheme (SSR-safe). */
	getSystemTheme(): 'light' | 'dark' {
		if (typeof window === 'undefined') return 'light';
		return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
	}

	/** Apply the resolved theme class to `<html>` and sync mobile browser chrome color. */
	applyTheme() {
		if (typeof window === 'undefined') return;

		const root = document.documentElement;
		root.classList.remove('light', 'dark');
		root.classList.add(this.resolvedTheme);

		const themeColorMeta = document.querySelector('meta[name="theme-color"]');
		if (themeColorMeta) {
			themeColorMeta.setAttribute(
				'content',
				this.resolvedTheme === 'dark' ? '#121423' : '#f8fafc'
			);
		}
	}

	/** Flip between light and dark themes. */
	toggle() {
		const newTheme = this.resolvedTheme === 'dark' ? 'light' : 'dark';
		this.setTheme(newTheme);
	}
}

export const themeState = new ThemeState();
