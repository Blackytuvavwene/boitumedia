<!--
	Development Process Timeline (`ProcessTimeline.svelte`)

	Critical Layout & CLS Fixes:
	1. **Eliminated Scroll-Triggered CLS**: Previously swapped an empty `h-28` div
	   with the full step card via `{#if visibleSteps[index]}`, causing vertical
	   layout jumps as cards entered view and hiding content from SSR/crawlers.
	   Now every step card is always rendered in the DOM (100% SSR & SEO friendly,
	   0.00 CLS) and revealed purely via GPU-composited `opacity` + `transform`.
	2. **Fixed Responsive Breakpoint Collision**: Previously placed the timeline
	   rail at `left-4` on `sm:` while sizing cards to `sm:w-[calc(50%-2.5rem)]`,
	   causing cards on 640px–767px screens to collide with the rail and badges.
	   Now uses a clean left-aligned rail (`left-5` + `pl-14`) below `md:` and
	   switches seamlessly to the centered alternating two-column layout at `md:`.
	3. **Fixed Conflicting Utility Classes**: Removed `flex hidden` collision.
-->
<script lang="ts">
	import { inview } from 'svelte-inview';
	import { useMediaQuery } from '$lib/utils/useMediaQuery';

	const isReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

	const steps = [
		{
			title: 'Discovery',
			description: 'We analyze your business goals, target audience, and functional requirements.'
		},
		{
			title: 'Architecture & Planning',
			description:
				'We design a clean system architecture, project roadmap, and responsive UX frames.'
		},
		{
			title: 'Agile Development',
			description:
				'Our engineering team crafts modular, type-safe code backed by modern web standards.'
		},
		{
			title: 'Testing & QA',
			description:
				'Comprehensive performance audits, security validation, and cross-device testing.'
		},
		{
			title: 'Deployment & Scaling',
			description: 'Seamless cloud launch with continuous monitoring, maintenance, and analytics.'
		}
	];

	let visibleSteps = $state(Array(steps.length).fill(false));

	function handleInView(index: number, inView: boolean) {
		if (inView) {
			visibleSteps[index] = true;
		}
	}
</script>

<section id="process" class="cv-auto bg-muted/20 border-border/50 border-y py-20">
	<div class="container mx-auto px-6">
		<!-- Section Header -->
		<div class="mx-auto mb-16 max-w-3xl text-center">
			<span
				class="bg-primary/10 text-primary border-primary/20 mb-4 inline-block rounded-full border px-3 py-1 text-xs font-semibold"
			>
				How We Work
			</span>
			<h2 class="text-foreground text-3xl font-extrabold tracking-tight md:text-5xl">
				Our Development Process
			</h2>
			<p class="text-muted-foreground mt-4">
				From concept to deployment, our structured workflow ensures quality, speed, and
				transparency.
			</p>
		</div>

		<!-- Responsive Vertical Timeline -->
		<div class="relative mx-auto max-w-4xl">
			<!-- Vertical Rail: left-aligned on mobile/tablet (`left-5`), centered on `md+` (`md:left-1/2`) -->
			<div
				aria-hidden="true"
				class="from-primary via-secondary to-primary absolute top-0 bottom-0 left-5 w-0.5 -translate-x-1/2 bg-gradient-to-b md:left-1/2"
			></div>

			<ol class="space-y-10 md:space-y-12">
				{#each steps as step, index (step.title)}
					{@const isEven = index % 2 === 0}
					{@const isVisible = visibleSteps[index] || $isReducedMotion}
					<li
						use:inview={{ rootMargin: '0px 0px -60px 0px', unobserveOnEnter: true }}
						oninview_change={({ detail }) => handleInView(index, detail.inView)}
						class="relative flex items-center pl-14 md:pl-0"
					>
						<!-- Step Number Node pinned to the vertical rail -->
						<div
							aria-hidden="true"
							class="bg-primary text-primary-foreground border-background absolute left-5 z-10 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border-4 text-sm font-extrabold shadow-md md:left-1/2"
						>
							{index + 1}
						</div>

						<!--
							Always-mounted Step Content Card (zero CLS, full SSR visibility).
							Animates only `opacity` and `transform` on scroll entry.
						-->
						<div
							class="bg-card border-border hover:border-primary/50 w-full rounded-2xl border p-6 shadow-sm transition-[transform,opacity,border-color,box-shadow] duration-500 ease-out hover:-translate-y-1 hover:shadow-md md:w-[calc(50%-2.5rem)] {isEven
								? 'md:mr-auto md:text-right'
								: 'md:ml-auto md:text-left'} {isVisible
								? 'translate-y-0 opacity-100'
								: 'translate-y-6 opacity-0'}"
						>
							<div class="text-primary mb-1 text-xs font-bold tracking-wider uppercase">
								Step {index + 1}
							</div>
							<h3 class="text-foreground mb-2 text-xl font-bold">{step.title}</h3>
							<p class="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
						</div>
					</li>
				{/each}
			</ol>
		</div>
	</div>
</section>
