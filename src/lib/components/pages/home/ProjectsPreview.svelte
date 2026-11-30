<!--
	Homepage Portfolio Showcase (`ProjectsPreview.svelte`)

	Layout & Content Loading Fixes:
	- Uses `.cv-auto` (`content-visibility: auto`) for fast initial page render.
	- Fixed conflicting `block flex` utility classes on card anchor wrappers.
	- Uses explicit `aspect-[16/10]` containers with intrinsic `width`/`height`
	  on every `<img>` to prevent CLS while images lazy-load.
	- Applies `object-cover object-top` so desktop website/app screenshots frame
	  their hero/header cleanly instead of cropping into the middle of the page.
	- Clears stagger delay once visible so filter switching & hover states have 0ms lag.
-->
<script lang="ts">
	import { inview } from 'svelte-inview';
	import Button from '$lib/components/global/ui/Button.svelte';
	import { ArrowUpRight } from '@lucide/svelte';
	import { projects } from '$lib/data/projects';
	import { useMediaQuery } from '$lib/utils/useMediaQuery';

	const isReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

	const filterOptions = [
		{ id: 'all', label: 'All Work' },
		{ id: 'flutter', label: 'Flutter Apps' },
		{ id: 'svelte', label: 'Svelte Web' },
		{ id: 'python', label: 'Python & SQL' }
	] as const;

	let selectedCategory = $state<string>('all');
	let isHeaderInView = $state(false);
	let isCardsInView = $state(false);

	const showHeader = $derived(isHeaderInView || $isReducedMotion);
	const showCards = $derived(isCardsInView || $isReducedMotion);

	const previewProjects = $derived(
		projects.map((p) => ({
			...p,
			href: `/projects/${p.id}`
		}))
	);

	const filteredProjects = $derived(
		selectedCategory === 'all'
			? previewProjects
			: previewProjects.filter((p) => p.category === selectedCategory)
	);
</script>

<section
	class="cv-auto bg-background border-border/50 relative w-full overflow-hidden border-b py-24"
>
	<!-- Decorative Giant Background Watermark -->
	<div
		aria-hidden="true"
		class="text-stroke-watermark pointer-events-none absolute top-6 left-1/2 z-0 -translate-x-1/2 text-[12vw] leading-none font-black tracking-widest whitespace-nowrap uppercase select-none"
	>
		PORTFOLIO
	</div>

	<div class="relative z-10 container mx-auto px-6">
		<!-- Section Header -->
		<div
			use:inview={{ rootMargin: '0px 0px -40px 0px', unobserveOnEnter: true }}
			oninview_change={({ detail }) => {
				if (detail.inView) isHeaderInView = true;
			}}
			class="mx-auto mb-10 max-w-3xl text-center transition-[transform,opacity] duration-500 ease-out {showHeader
				? 'translate-y-0 opacity-100'
				: 'translate-y-8 opacity-0'}"
		>
			<span
				class="bg-primary/10 text-primary border-primary/20 mb-3 inline-block rounded-full border px-3.5 py-1 text-xs font-semibold shadow-sm"
			>
				Portfolio Showcase
			</span>
			<h2
				class="text-foreground text-4xl font-black tracking-tight uppercase sm:text-5xl md:text-6xl"
			>
				/SELECTED WORK
			</h2>
			<p class="text-muted-foreground mt-3 text-base">
				Real-world mobile applications, web platforms, and backend software built by Boitumelo
				Tubabwene.
			</p>
		</div>

		<!-- Category Filter Tabs & View All Link -->
		<div
			class="border-border/60 mx-auto mb-12 flex max-w-5xl flex-col items-center justify-between gap-6 border-b pb-6 transition-[transform,opacity] duration-500 ease-out sm:flex-row {showHeader
				? 'translate-y-0 opacity-100'
				: 'translate-y-6 opacity-0'}"
		>
			<!-- Interactive Filter Pills -->
			<div class="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Filter projects by technology">
				{#each filterOptions as option (option.id)}
					<button
						type="button"
						onclick={() => (selectedCategory = option.id)}
						aria-pressed={selectedCategory === option.id}
						class={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition-[transform,background-color,color,box-shadow] duration-200 ${
							selectedCategory === option.id
								? 'bg-primary text-primary-foreground scale-105 shadow-md'
								: 'bg-card text-muted-foreground hover:text-foreground hover:bg-muted border-border border'
						}`}
					>
						{option.label}
					</button>
				{/each}
			</div>

			<!-- View All Projects CTA -->
			<a href="/projects">
				<Button
					size="sm"
					variant="secondary"
					class="glass-pill flex items-center space-x-2 rounded-full transition-transform hover:scale-105"
				>
					<span>View All Work</span>
					<ArrowUpRight size={14} />
				</Button>
			</a>
		</div>

		<!-- Responsive Project Cards Grid -->
		<div
			use:inview={{ rootMargin: '0px 0px -40px 0px', unobserveOnEnter: true }}
			oninview_change={({ detail }) => {
				if (detail.inView) isCardsInView = true;
			}}
		>
			<div class="mx-auto grid max-w-6xl gap-8 md:grid-cols-2 lg:grid-cols-3">
				{#each filteredProjects as p, index (p.id)}
					<article
						class="group border-border bg-card hover:border-primary/50 relative flex transform-gpu flex-col overflow-hidden rounded-3xl border shadow-sm transition-[transform,opacity,border-color,box-shadow] duration-500 ease-out hover:-translate-y-1.5 hover:shadow-2xl {showCards
							? 'translate-y-0 opacity-100'
							: 'translate-y-10 opacity-0'}"
						style={!showCards ? `transition-delay: ${index * 80}ms;` : undefined}
					>
						<a href={p.href} class="flex h-full flex-col">
							<!-- 16:10 Image Container reserves exact aspect ratio to prevent CLS -->
							<div class="bg-muted relative aspect-[16/10] w-full overflow-hidden">
								<span
									class="bg-background/90 text-foreground border-border absolute top-4 left-4 z-10 rounded-full border px-3 py-1 text-xs font-bold backdrop-blur-md"
								>
									{p.categoryLabel}
								</span>

								<!-- Floating Circle Arrow Indicator -->
								<div
									aria-hidden="true"
									class="bg-background/90 text-foreground group-hover:bg-primary group-hover:text-primary-foreground absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full shadow-lg transition-[transform,background-color,color] duration-300 group-hover:scale-110"
								>
									<ArrowUpRight size={18} />
								</div>

								<img
									src={p.image}
									alt={p.title}
									width={p.imageWidth}
									height={p.imageHeight}
									class="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
									loading="lazy"
									decoding="async"
								/>
							</div>

							<!-- Card Body -->
							<div class="flex flex-grow flex-col justify-between space-y-4 p-6">
								<div>
									<span class="text-primary text-xs font-semibold tracking-wide uppercase">
										{p.subtitle}
									</span>
									<h3
										class="text-foreground group-hover:text-primary mt-1 text-xl font-bold transition-colors"
									>
										{p.title}
									</h3>
									<p class="text-muted-foreground mt-2 text-sm leading-relaxed">{p.description}</p>
								</div>

								<!-- Technology Tags Footer -->
								<div class="border-border/50 flex flex-wrap gap-2 border-t pt-3">
									{#each p.tags as tag (tag)}
										<span
											class="bg-muted text-foreground border-border rounded-full border px-2.5 py-1 text-xs font-medium"
										>
											{tag}
										</span>
									{/each}
								</div>
							</div>
						</a>
					</article>
				{/each}
			</div>
		</div>
	</div>
</section>
