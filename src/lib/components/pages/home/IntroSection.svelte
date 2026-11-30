<!--
	Homepage Hero Section (`IntroSection.svelte`)

	Web Vitals & Layout Optimizations:
	- **LCP (Largest Contentful Paint)**: Removed artificial 300ms–900ms JS entrance
	  delays on the hero headline and developer portrait so above-the-fold content
	  paints immediately on first frame.
	- **Image Optimization**: Uses `<picture>` with pre-compressed WebP
	  (`/developer_portrait.webp`, 43.5 KB) + JPEG fallback, explicit `width="384"`
	  and `height="384"`, `loading="eager"`, and `fetchpriority="high"`.
	- **INP & Main-Thread Relief**: Circuit board canvas is deferred via
	  `requestIdleCallback` and auto-paused when off-screen or tab-hidden via
	  `mountCircuitCanvas()`.
	- **Layout Spacing**: Adjusted top padding (`pt-10 pb-16`) because `<main class="pt-16">`
	  already offsets the fixed 64px navbar, preventing excessive top whitespace.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import Button from '$lib/components/global/ui/Button.svelte';
	import { HomePageStrings } from '$lib/utils/strings';
	import { projects } from '$lib/data/projects';
	import { useMediaQuery } from '$lib/utils/useMediaQuery';
	import { mountCircuitCanvas } from '$lib/utils/circuitCanvas';
	import {
		ArrowUpRight,
		Code2,
		Smartphone,
		Database,
		Terminal,
		Award,
		Mail
	} from '@lucide/svelte';
	import { SiGithub, SiFacebook, SiX, SiWhatsapp } from '@icons-pack/svelte-simple-icons';

	let canvasEl: HTMLCanvasElement | undefined = $state();
	const isReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

	/** Zero-padded project count badge kept automatically in sync with `projects.ts`. */
	const projectCountLabel = String(projects.length).padStart(2, '0');

	onMount(() => {
		if (!canvasEl || $isReducedMotion) return;
		return mountCircuitCanvas(canvasEl, {
			fallbackHeight: 680,
			minWidthForDensity: 700,
			densityDivisor: 95,
			maxLinkDistance: 190,
			maxSignals: 24
		});
	});

	const techBadges = [
		{ name: 'Flutter', icon: Smartphone, color: 'text-primary' },
		{ name: 'Python', icon: Terminal, color: 'text-emerald-500' },
		{ name: 'Svelte & SvelteKit', icon: Code2, color: 'text-orange-500' },
		{ name: 'SQL', icon: Database, color: 'text-blue-500' },
		{ name: 'Google IT Support Enrolled', icon: Award, color: 'text-primary', highlight: true }
	];

	const socialPills = [
		{ name: 'GitHub', href: 'https://github.com/Blackytuvavwene', icon: SiGithub },
		{ name: 'X', href: 'https://x.com/Blackytubabwene', icon: SiX },
		{ name: 'Facebook', href: 'https://www.facebook.com/boitumelo.blacky', icon: SiFacebook },
		{ name: 'Email', href: 'mailto:hello@boitumedia.com', icon: Mail },
		{ name: 'WhatsApp', href: 'https://wa.me/26777465201', icon: SiWhatsapp }
	];
</script>

<section
	class="from-background via-muted/30 to-background relative flex min-h-[calc(100svh-4rem)] items-center justify-center overflow-hidden bg-gradient-to-b pt-10 pb-16"
>
	<!-- Decorative Giant Outline Watermark Typography -->
	<div
		aria-hidden="true"
		class="text-stroke-watermark pointer-events-none absolute top-10 left-1/2 z-0 -translate-x-1/2 text-[14vw] leading-none font-black tracking-widest whitespace-nowrap uppercase select-none sm:text-[16vw]"
	>
		BOITUMELO
	</div>

	<!-- Viewport-Aware Animated Circuit Canvas Background -->
	{#if !$isReducedMotion}
		<canvas
			bind:this={canvasEl}
			aria-hidden="true"
			class="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-80 dark:opacity-90"
		></canvas>
	{/if}

	<!-- Decorative Ambient Glow Orbs -->
	<div
		aria-hidden="true"
		class="bg-primary/15 animate-pulse-glow pointer-events-none absolute top-1/3 left-1/4 z-0 h-96 w-96 rounded-full blur-3xl"
	></div>
	<div
		aria-hidden="true"
		class="bg-secondary/15 animate-pulse-glow pointer-events-none absolute right-1/4 bottom-1/4 z-0 h-96 w-96 rounded-full blur-3xl"
		style="animation-delay: 2s;"
	></div>

	<div class="relative z-10 container mx-auto px-6">
		<!-- Top Bar Availability Pill & Quick Nav Counters -->
		<div class="mb-8 flex items-center justify-between">
			<div
				class="glass-pill text-foreground inline-flex items-center space-x-2.5 rounded-full px-4 py-1.5 text-xs font-semibold shadow-sm transition-transform hover:scale-105"
			>
				<span class="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500"></span>
				<span>Available for New Projects</span>
			</div>

			<!-- Desktop Quick Count Badges -->
			<div
				class="text-muted-foreground hidden items-center space-x-6 text-xs font-medium md:flex"
			>
				<a href="/projects" class="hover:text-primary transition-colors">
					Work <span class="text-xs opacity-65">[{projectCountLabel}]</span>
				</a>
				<a href="/about" class="hover:text-primary transition-colors">
					Stack <span class="text-xs opacity-65">[04]</span>
				</a>
				<a href="/about" class="hover:text-primary transition-colors">
					Certificate <span class="text-xs opacity-65">[Google IT]</span>
				</a>
			</div>
		</div>

		<!-- Main Hero Two-Column Grid -->
		<div class="grid items-center gap-12 pt-2 lg:grid-cols-12">
			<!-- Left Column: Editorial Headline, Bio, Stack Badges & Primary CTAs -->
			<div class="space-y-6 text-left lg:col-span-7">
				<div>
					<span
						class="text-primary mb-1 block font-serif text-2xl font-normal italic sm:text-3xl md:text-4xl"
					>
						Hey there, I am
					</span>

					<!-- Primary LCP Heading — rendered immediately with zero JS delay -->
					<h1
						class="text-foreground text-4xl leading-[1.05] font-black tracking-tight sm:text-6xl md:text-7xl"
					>
						BOITUMELO <br />
						<span class="animate-shimmer"> TUBABWENE </span>
					</h1>
				</div>

				<!-- Role & Location Tag -->
				<div
					class="bg-primary/10 text-primary border-primary/20 inline-block rounded-lg border px-3.5 py-1 text-sm font-semibold shadow-sm"
				>
					Self-Taught Software Developer • Botswana 🇧🇼
				</div>

				<!-- Bio Summary -->
				<p class="text-muted-foreground max-w-xl text-base leading-relaxed font-normal sm:text-lg">
					{HomePageStrings.HERO_PARAGRAPH}
				</p>

				<!-- Core Stack Badges -->
				<div class="flex flex-wrap items-center gap-2 pt-2">
					{#each techBadges as badge (badge.name)}
						{@const Icon = badge.icon}
						<div
							class={`inline-flex items-center space-x-1.5 rounded-lg border px-3 py-1 text-xs shadow-sm transition-transform hover:-translate-y-1 ${
								badge.highlight
									? 'bg-primary/10 border-primary/30 text-primary font-semibold'
									: 'bg-card border-border text-foreground font-medium'
							}`}
						>
							<Icon size={14} class={badge.color} />
							<span>{badge.name}</span>
						</div>
					{/each}
				</div>

				<!-- Primary & Secondary Call-To-Action Buttons -->
				<div class="flex flex-wrap items-center gap-4 pt-4">
					<a href="/contact">
						<Button
							size="lg"
							class="flex items-center space-x-2 shadow-lg transition-transform hover:scale-105"
						>
							<span>Let's Collaborate</span>
							<ArrowUpRight size={18} />
						</Button>
					</a>
					<a href="/projects">
						<Button
							size="lg"
							variant="secondary"
							class="flex items-center space-x-2 transition-transform hover:scale-105"
						>
							<span>Selected Work</span>
							<ArrowUpRight size={18} />
						</Button>
					</a>
				</div>
			</div>

			<!-- Right Column: LCP Portrait Frame & Social Links Matrix -->
			<div class="relative flex flex-col items-center justify-center lg:col-span-5">
				<div class="group animate-float relative h-64 w-64 sm:h-80 sm:w-80 md:h-96 md:w-96">
					<!-- Animated Glow Ring -->
					<div
						aria-hidden="true"
						class="from-primary to-secondary animate-pulse-glow absolute -inset-4 rounded-full bg-gradient-to-r via-cyan-400 opacity-60 blur-xl transition-opacity group-hover:opacity-100"
					></div>

					<!-- Portrait Frame with Explicit Aspect/Dimensions for Zero CLS -->
					<div
						class="border-primary/40 bg-card relative h-full w-full overflow-hidden rounded-3xl border-2 shadow-2xl"
					>
						<picture>
							<source srcset="/developer_portrait.webp" type="image/webp" />
							<img
								src="/developer_portrait.jpg"
								alt="Boitumelo Tubabwene - Self-Taught Developer"
								width="384"
								height="384"
								loading="eager"
								fetchpriority="high"
								decoding="async"
								class="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
							/>
						</picture>
						<div
							aria-hidden="true"
							class="from-background/90 absolute inset-0 bg-gradient-to-t via-transparent to-transparent opacity-60"
						></div>
						<div class="absolute right-4 bottom-4 left-4 text-center">
							<span
								class="text-foreground bg-background/85 border-border rounded-full border px-3.5 py-1 text-xs font-bold tracking-wider uppercase shadow-md backdrop-blur-md"
							>
								Boitumelo Tubabwene
							</span>
						</div>
					</div>
				</div>

				<!-- Floating Glassmorphic Social Links -->
				<div class="mt-8 flex flex-wrap items-center justify-center gap-2.5">
					{#each socialPills as social (social.name)}
						{@const SocialIcon = social.icon}
						<a
							href={social.href}
							target="_blank"
							rel="noopener noreferrer"
							class="glass-pill text-foreground flex items-center space-x-2 rounded-full px-4 py-2 text-xs font-semibold shadow-sm transition-transform duration-200 hover:scale-105"
						>
							<SocialIcon size={14} />
							<span>{social.name}</span>
							<ArrowUpRight size={12} />
						</a>
					{/each}
				</div>
			</div>
		</div>
	</div>
</section>
