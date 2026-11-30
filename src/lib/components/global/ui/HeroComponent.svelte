<!--
	Shared Secondary Page Hero (`HeroComponent.svelte`)

	Used across `/about`, `/projects`, and `/contact`.
	Web Vitals & Architecture Improvements:
	- Delegates the animated circuit background to the shared `mountCircuitCanvas()`
	  utility (deferred via `requestIdleCallback`, auto-paused when off-screen or
	  tab-hidden), removing ~130 lines of duplicated canvas logic.
	- Removes artificial JS `in:fly`/`in:fade`/`in:scale` delays on the hero `<h1>`
	  and subtitle so above-the-fold LCP content paints immediately.
	- Marks purely decorative watermark, canvas, and glow orbs with `aria-hidden="true"`.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { ArrowLeft } from '@lucide/svelte';
	import { useMediaQuery } from '$lib/utils/useMediaQuery';
	import { mountCircuitCanvas } from '$lib/utils/circuitCanvas';

	let {
		title,
		content,
		badge = '',
		backText = 'Back to Home',
		showBack = false,
		watermarkText = ''
	}: {
		title: {
			heading: string;
			subheading: string;
		};
		content: string;
		badge?: string;
		backText?: string;
		showBack?: boolean;
		watermarkText?: string;
	} = $props();

	let canvasEl: HTMLCanvasElement | undefined = $state();
	const isReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

	const displayWatermark = $derived(watermarkText || title.subheading || title.heading);

	onMount(() => {
		if (!canvasEl || $isReducedMotion) return;
		return mountCircuitCanvas(canvasEl, {
			fallbackHeight: 450,
			minWidthForDensity: 600,
			densityDivisor: 110,
			maxLinkDistance: 180,
			maxSignals: 18
		});
	});
</script>

<section
	class="from-background via-muted/40 to-background border-border/60 relative flex min-h-[340px] items-center overflow-hidden border-b bg-gradient-to-b py-14 md:min-h-[400px] md:py-16"
>
	<!-- Decorative Giant Background Watermark -->
	<div
		aria-hidden="true"
		class="text-stroke-watermark pointer-events-none absolute top-4 left-1/2 z-0 -translate-x-1/2 text-[13vw] leading-none font-black tracking-widest whitespace-nowrap uppercase select-none"
	>
		/{displayWatermark}
	</div>

	<!-- Viewport-Aware Circuit Canvas Background -->
	{#if !$isReducedMotion}
		<canvas
			bind:this={canvasEl}
			aria-hidden="true"
			class="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-75 dark:opacity-90"
		></canvas>
	{/if}

	<!-- Decorative Ambient Glow Orbs -->
	<div
		aria-hidden="true"
		class="bg-primary/15 animate-pulse-glow pointer-events-none absolute top-1/4 left-1/4 z-0 h-72 w-72 rounded-full blur-3xl"
	></div>
	<div
		aria-hidden="true"
		class="bg-secondary/15 animate-pulse-glow pointer-events-none absolute right-1/4 bottom-1/4 z-0 h-80 w-80 rounded-full blur-3xl"
		style="animation-delay: 2s;"
	></div>

	<!-- Foreground Hero Content (immediately painted for optimal LCP) -->
	<div class="relative z-10 container mx-auto max-w-5xl px-6">
		{#if showBack}
			<div>
				<a
					href="/"
					class="text-primary hover:text-primary/80 group mb-6 inline-flex items-center space-x-2 text-sm font-semibold transition-colors"
				>
					<ArrowLeft size={16} class="transition-transform group-hover:-translate-x-1" />
					<span>{backText}</span>
				</a>
			</div>
		{/if}

		{#if badge}
			<div
				class="bg-primary/10 text-primary border-primary/30 mb-4 inline-flex items-center space-x-2 rounded-full border px-3.5 py-1 text-xs font-semibold shadow-sm backdrop-blur-md transition-transform hover:scale-105"
			>
				<span class="bg-primary h-2 w-2 animate-pulse rounded-full"></span>
				<span>{badge}</span>
			</div>
		{/if}

		<h1
			class="text-foreground mb-6 text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
		>
			{title.heading} <span class="animate-shimmer">{title.subheading}</span>
		</h1>

		<p class="text-muted-foreground max-w-3xl text-lg leading-relaxed font-normal md:text-xl">
			{content}
		</p>
	</div>
</section>
