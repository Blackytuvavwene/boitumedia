<!--
	Global Fixed Navigation Bar (`Navbar.svelte`)

	Layout & Web Vitals decisions:
	- Fixed height `h-16` (64px) across both scrolled and unscrolled states so
	  scrolling only transitions paint properties (background, border, shadow)
	  without triggering layout recalculation or shifting the mobile drawer offset.
	- Mobile backdrop and drawer are pinned at `top-16` (64px), matching the header
	  height exactly on every viewport.
	- Brand icon uses a 96x96 WebP (`/logo-icon.webp`, ~6.5 KB vs 100 KB PNG)
	  with explicit `width` and `height` attributes for zero CLS.
	- Supports nested route active states (e.g. `/projects/[id]` highlights Projects),
	  `aria-current="page"`, outside-click dismissal, and `Escape` key dismissal.
-->
<script lang="ts">
	import { useClickOutside } from '@ariefsn/svelte-use';
	import { Menu, X, ArrowUpRight } from '@lucide/svelte';
	import { fly, fade } from 'svelte/transition';
	import { page } from '$app/state';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import Button from '$lib/components/global/ui/Button.svelte';

	/** Current vertical scroll offset bound to `window.scrollY`. */
	let y = $state(0);
	/** Activates elevated glassmorphic header styling once user scrolls past 40px. */
	const isScrolled = $derived(y > 40);

	/** Controls visibility of the mobile slide-down navigation drawer. */
	let isMenuOpen = $state(false);
	let headerElement = $state<HTMLElement | null>(null);
	const mobileMenuId = 'mobile-navigation-menu';

	// Close mobile menu when clicking outside the `<header>` region
	useClickOutside(
		() => headerElement,
		() => {
			if (isMenuOpen) {
				isMenuOpen = false;
			}
		}
	);

	function closeMenu() {
		isMenuOpen = false;
	}

	/** Allow keyboard users to dismiss the mobile navigation drawer with Escape. */
	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && isMenuOpen) {
			isMenuOpen = false;
		}
	}

	/** Check whether a navigation item matches the current route (including subpaths). */
	function isLinkActive(path: string, currentPathname: string): boolean {
		return path === '/' ? currentPathname === '/' : currentPathname.startsWith(path);
	}

	const navLinks = [
		{ name: 'Home', path: '/' },
		{ name: 'About', path: '/about' },
		{ name: 'Projects', path: '/projects' },
		{ name: 'Contact', path: '/contact' }
	];
</script>

<svelte:window bind:scrollY={y} onkeydown={handleKeydown} />

<!-- Constant `h-16` (64px) header prevents layout shift on scroll and aligns with `<main class="pt-16">` -->
<header
	bind:this={headerElement}
	class="fixed top-0 right-0 left-0 z-50 flex h-16 w-full items-center border-b transition-[background-color,border-color,box-shadow] duration-300 ease-in-out {isScrolled
		? 'glass-panel border-border/80 shadow-md'
		: 'bg-background/85 border-transparent backdrop-blur-md'}"
>
	<nav
		class="container mx-auto flex items-center justify-between px-6"
		aria-label="Main Navigation"
	>
		<!-- Brand Logo -->
		<a
			href="/"
			onclick={closeMenu}
			aria-label="BoituMedia Home"
			class="group flex items-center space-x-2.5"
		>
			<img
				src="/logo-icon.webp"
				alt="BoituMedia Logo Icon"
				width="34"
				height="34"
				decoding="async"
				class="h-8.5 w-8.5 object-contain transition-transform duration-200 group-hover:scale-105"
			/>
			<div class="flex items-center tracking-tight">
				<span
					class="text-foreground group-hover:text-primary text-2xl font-black transition-colors"
				>
					Boitu
				</span>
				<span class="text-primary text-2xl font-black">Media</span>
			</div>
		</a>

		<!-- Desktop Navigation Links -->
		<ul class="hidden items-center space-x-8 md:flex">
			{#each navLinks as link (link.path)}
				{@const isActive = isLinkActive(link.path, page.url.pathname)}
				<li>
					<a
						href={link.path}
						aria-current={isActive ? 'page' : undefined}
						class="relative px-2 py-1 text-sm font-semibold transition-colors duration-200 {isActive
							? 'text-primary font-bold'
							: 'text-foreground/80 hover:text-primary'}"
					>
						{link.name}
						{#if isActive}
							<span
								class="bg-primary absolute right-0 bottom-0 left-0 h-0.5 rounded-full"
								in:fly={{ y: 2, duration: 150 }}
							></span>
						{/if}
					</a>
				</li>
			{/each}
		</ul>

		<!-- Desktop Actions: Theme Toggle & Primary CTA -->
		<div class="hidden items-center gap-4 md:flex">
			<ThemeToggle />
			<a href="/contact">
				<Button
					size="md"
					class="flex items-center space-x-1.5 shadow-md transition-transform hover:scale-105"
				>
					<span>Get a Quote</span>
					<ArrowUpRight size={16} />
				</Button>
			</a>
		</div>

		<!-- Mobile Controls: Theme Toggle & Drawer Trigger -->
		<div class="flex items-center gap-3 md:hidden">
			<ThemeToggle />
			<button
				type="button"
				aria-label={isMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
				aria-expanded={isMenuOpen}
				aria-controls={mobileMenuId}
				class="text-foreground bg-muted/60 hover:bg-muted focus-visible:ring-primary border-border cursor-pointer rounded-xl border p-2 focus-visible:ring-2 focus-visible:outline-none"
				onclick={() => (isMenuOpen = !isMenuOpen)}
			>
				{#if isMenuOpen}
					<X size={22} />
				{:else}
					<Menu size={22} />
				{/if}
			</button>
		</div>
	</nav>

	<!-- Mobile Dropdown Navigation Drawer (flush at `top-16` / 64px) -->
	{#if isMenuOpen}
		<!-- Dimmed Backdrop Overlay -->
		<button
			type="button"
			tabindex="-1"
			aria-label="Close menu backdrop"
			class="fixed inset-0 top-16 z-40 h-[calc(100vh-4rem)] w-full cursor-default border-none bg-black/60 p-0 backdrop-blur-sm md:hidden"
			onclick={closeMenu}
			in:fade={{ duration: 180 }}
		></button>

		<!-- Dropdown Navigation Panel -->
		<div
			id={mobileMenuId}
			transition:fly={{ y: -12, duration: 200 }}
			role="dialog"
			aria-modal="true"
			aria-label="Mobile navigation"
			class="bg-card/95 border-border fixed top-16 right-0 left-0 z-50 space-y-5 border-b p-6 shadow-2xl backdrop-blur-2xl md:hidden"
		>
			<ul class="flex flex-col space-y-2">
				{#each navLinks as link (link.path)}
					{@const isActive = isLinkActive(link.path, page.url.pathname)}
					<li>
						<a
							href={link.path}
							onclick={closeMenu}
							aria-current={isActive ? 'page' : undefined}
							class="flex items-center justify-between rounded-xl px-4 py-3 text-base font-semibold transition-colors {isActive
								? 'bg-primary/10 text-primary border-primary/20 border font-bold'
								: 'text-foreground hover:bg-muted'}"
						>
							<span>{link.name}</span>
							{#if isActive}
								<span class="bg-primary h-2 w-2 animate-pulse rounded-full"></span>
							{/if}
						</a>
					</li>
				{/each}
			</ul>

			<div class="border-border flex items-center justify-between border-t pt-4">
				<span class="text-muted-foreground text-xs font-semibold">Boitumelo Tubabwene</span>
				<a href="/contact" onclick={closeMenu}>
					<Button size="sm" class="flex items-center space-x-1.5 shadow-md">
						<span>Get a Quote</span>
						<ArrowUpRight size={14} />
					</Button>
				</a>
			</div>
		</div>
	{/if}
</header>
