<!--
	Root Application Layout (`src/routes/+layout.svelte`)

	Provides the persistent page shell shared across all routes:
	- Accessible "Skip to main content" link positioned as the first focusable
	  element in the DOM (before the fixed `<Navbar />`).
	- Fixed 64px (`h-16`) `<Navbar />` matched by `<main class="pt-16">` so page
	  content never shifts or hides beneath the header.
	- `overflow-x-clip` on the root wrapper to prevent accidental horizontal
	  scrollbars from decorative glows while keeping `position: sticky` working.
	- Reactive theme synchronization via Svelte 5 `$effect`.
-->
<script lang="ts">
	import '../app.css';
	import Navbar from '$lib/components/navbar/Navbar.svelte';
	import Footer from '$lib/components/footer/Footer.svelte';
	import { themeState } from '$lib/stores/theme.svelte';
	import type { Snippet } from 'svelte';

	interface Props {
		children?: Snippet;
	}

	let { children }: Props = $props();

	/**
	 * Keep the `<html class="light|dark">` attribute and `<meta name="theme-color">`
	 * synchronized whenever the user toggles themes at runtime.
	 * Initial paint theme is already applied synchronously in `src/app.html`.
	 */
	$effect(() => {
		themeState.updateResolvedTheme();
		themeState.applyTheme();
	});
</script>

<div
	class="bg-background text-foreground selection:bg-primary/20 selection:text-primary flex min-h-screen flex-col overflow-x-clip"
>
	<!-- First focusable element in DOM order for keyboard/screen-reader navigation -->
	<a
		href="#main-content"
		class="bg-background text-foreground focus-visible:ring-primary sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-lg focus:px-4 focus:py-2 focus:shadow-md focus:outline-none focus-visible:ring-2"
	>
		Skip to main content
	</a>

	<!-- Persistent fixed top navigation bar (64px height) -->
	<Navbar />

	<!-- Main route outlet: `pt-16` (64px) matches fixed navbar height to eliminate CLS -->
	<main id="main-content" class="flex-grow pt-16">
		{#if children}
			{@render children()}
		{/if}
	</main>

	<!-- Site-wide footer with quick consultation form and navigation links -->
	<Footer />
</div>
