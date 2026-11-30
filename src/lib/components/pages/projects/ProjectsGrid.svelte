<!--
	Interactive Projects Gallery & Quick-View Modal (`ProjectsGrid.svelte`)

	Layout, Content Loading & Performance Fixes:
	- Removed 6 unused Lucide icon imports to reduce client JS bundle size.
	- Added keyed `{#each}` blocks for categories and tags to prevent unnecessary DOM recreation.
	- Added explicit `width`/`height` attributes and `aspect-[16/10]` containers with
	  `object-cover object-top` so screenshots reserve exact space (zero CLS) and frame
	  the top hero of each site/app cleanly.
	- Added a direct "Full Case Study" link inside the quick-view dialog so users can
	  seamlessly navigate to `/projects/[id]`.
-->
<script lang="ts">
	import { fade, scale } from 'svelte/transition';
	import { createDialog, melt } from '@melt-ui/svelte';
	import { ExternalLink, X, ArrowUpRight } from '@lucide/svelte';
	import { SiGithub } from '@icons-pack/svelte-simple-icons';
	import Button from '$lib/components/global/ui/Button.svelte';
	import { projects, type Project } from '$lib/data/projects';

	const categories = [
		{ id: 'all', label: 'All Projects' },
		{ id: 'flutter', label: 'Flutter Mobile' },
		{ id: 'svelte', label: 'Svelte Web' },
		{ id: 'python', label: 'Python & SQL' }
	] as const;

	let selectedCategory = $state<string>('all');
	let selectedProject = $state<Project | null>(null);

	const filteredProjects = $derived(
		selectedCategory === 'all' ? projects : projects.filter((p) => p.category === selectedCategory)
	);

	// Accessible Melt UI modal dialog primitive (handles focus trap, Escape key & ARIA roles)
	const {
		elements: { overlay, content, title, description, close },
		states: { open }
	} = createDialog();

	function openModal(project: Project) {
		selectedProject = project;
		open.set(true);
	}
</script>

<section class="bg-background py-16">
	<div class="container mx-auto max-w-6xl px-6">
		<!-- Category Filter Pills -->
		<div
			class="mb-12 flex flex-wrap items-center justify-center gap-3"
			role="group"
			aria-label="Filter projects by category"
		>
			{#each categories as cat (cat.id)}
				<button
					type="button"
					onclick={() => (selectedCategory = cat.id)}
					aria-pressed={selectedCategory === cat.id}
					class={`cursor-pointer rounded-full px-5 py-2.5 text-xs font-bold transition-[transform,background-color,color,box-shadow] duration-200 ${
						selectedCategory === cat.id
							? 'bg-primary text-primary-foreground scale-105 shadow-lg'
							: 'bg-card text-muted-foreground hover:text-foreground hover:bg-muted border-border border'
					}`}
				>
					{cat.label}
				</button>
			{/each}
		</div>

		<!-- Responsive 3-Column Projects Grid -->
		<div class="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
			{#each filteredProjects as project, idx (project.id)}
				<article
					class="group border-border bg-card hover:border-primary/50 flex flex-col justify-between overflow-hidden rounded-3xl border shadow-sm transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-2xl"
				>
					<button
						type="button"
						onclick={() => openModal(project)}
						class="focus-visible:ring-primary flex h-full w-full cursor-pointer flex-col justify-between rounded-3xl text-left focus-visible:ring-2 focus-visible:outline-none"
						aria-haspopup="dialog"
						aria-expanded={$open && selectedProject?.id === project.id}
					>
						<div class="w-full">
							<!-- 16:10 Preview Container with Explicit Dimensions for Zero CLS -->
							<div class="bg-muted relative aspect-[16/10] w-full overflow-hidden">
								<span
									class="bg-background/90 text-foreground border-border absolute top-4 left-4 z-10 rounded-full border px-3 py-1 text-xs font-bold backdrop-blur-md"
								>
									{project.category.toUpperCase()}
								</span>

								<!-- Floating Circle Arrow Affordance -->
								<div
									aria-hidden="true"
									class="bg-background/90 text-foreground group-hover:bg-primary group-hover:text-primary-foreground absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full shadow-lg transition-[transform,background-color,color] duration-300 group-hover:scale-110"
								>
									<ArrowUpRight size={18} />
								</div>

								<!-- Eager-load first 3 cards (above/near fold), lazy-load remaining cards -->
								<img
									src={project.image}
									alt={project.title}
									width={project.imageWidth}
									height={project.imageHeight}
									class="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
									loading={idx < 3 ? 'eager' : 'lazy'}
									fetchpriority={idx === 0 ? 'high' : 'auto'}
									decoding="async"
								/>
							</div>

							<!-- Card Body -->
							<div class="space-y-3 p-6">
								<h3
									class="text-foreground group-hover:text-primary text-xl font-bold transition-colors"
								>
									{project.title}
								</h3>
								<p class="text-muted-foreground line-clamp-2 text-sm leading-relaxed">
									{project.description}
								</p>
							</div>
						</div>

						<!-- Card Footer Technology Tags -->
						<div class="flex flex-wrap gap-2 p-6 pt-0">
							{#each project.tags as tag (tag)}
								<span
									class="bg-muted text-foreground border-border rounded-full border px-2.5 py-1 text-xs font-medium"
								>
									{tag}
								</span>
							{/each}
						</div>
					</button>
				</article>
			{/each}
		</div>

		<!-- Project Quick-View Modal Dialog -->
		{#if $open && selectedProject}
			<div
				use:melt={$overlay}
				class="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
				in:fade={{ duration: 180 }}
			></div>
			<div
				use:melt={$content}
				class="bg-card border-border fixed top-[50%] left-[50%] z-50 max-h-[85vh] w-[92vw] max-w-3xl translate-x-[-50%] translate-y-[-50%] overflow-y-auto rounded-3xl border p-6 shadow-2xl focus:outline-none md:p-8"
				in:scale={{ duration: 200, start: 0.96 }}
			>
				<div class="border-border mb-6 flex items-center justify-between border-b pb-4">
					<h2 use:melt={$title} class="text-foreground text-2xl font-bold">
						{selectedProject.title}
					</h2>
					<button
						use:melt={$close}
						type="button"
						aria-label="Close modal"
						class="bg-muted text-muted-foreground hover:text-foreground flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors"
					>
						<X size={18} />
					</button>
				</div>

				<div class="space-y-6">
					<!-- Desktop & Mobile Preview Screenshots -->
					<div class="grid gap-4 {selectedProject.mobileImage ? 'md:grid-cols-3' : 'grid-cols-1'}">
						<img
							src={selectedProject.image}
							alt={`${selectedProject.title} Desktop View`}
							width={selectedProject.imageWidth}
							height={selectedProject.imageHeight}
							class="border-border h-64 w-full rounded-2xl border object-cover object-top {selectedProject.mobileImage
								? 'md:col-span-2'
								: ''}"
							loading="eager"
							decoding="async"
						/>
						{#if selectedProject.mobileImage}
							<img
								src={selectedProject.mobileImage}
								alt={`${selectedProject.title} Mobile View`}
								width={selectedProject.mobileImageWidth}
								height={selectedProject.mobileImageHeight}
								class="border-border h-64 w-full rounded-2xl border object-cover object-top"
								loading="lazy"
								decoding="async"
							/>
						{/if}
					</div>

					<p use:melt={$description} class="text-muted-foreground leading-relaxed">
						{selectedProject.longDescription}
					</p>

					<div class="bg-muted/40 border-border grid gap-6 rounded-2xl border p-6 md:grid-cols-2">
						<div>
							<h3 class="text-foreground mb-2 font-bold">Key Challenges</h3>
							<p class="text-muted-foreground text-sm leading-relaxed">
								{selectedProject.challenges}
							</p>
						</div>
						<div>
							<h3 class="text-foreground mb-2 font-bold">Project Results</h3>
							<p class="text-muted-foreground text-sm leading-relaxed">{selectedProject.results}</p>
						</div>
					</div>

					<!-- Modal Action Links -->
					<div class="border-border flex flex-wrap items-center gap-3 border-t pt-4">
						<a href={`/projects/${selectedProject.id}`}>
							<Button size="md" class="flex items-center space-x-2">
								<span>Full Case Study</span>
								<ArrowUpRight size={16} />
							</Button>
						</a>
						{#if selectedProject.liveLink}
							<a href={selectedProject.liveLink} target="_blank" rel="noopener noreferrer">
								<Button variant="outline" size="md" class="flex items-center space-x-2">
									<span>Live Site</span>
									<ExternalLink size={16} />
								</Button>
							</a>
						{/if}
						<a href={selectedProject.githubLink} target="_blank" rel="noopener noreferrer">
							<Button variant="secondary" size="md" class="flex items-center space-x-2">
								<span>Source Code</span>
								<SiGithub size={16} />
							</Button>
						</a>
					</div>
				</div>
			</div>
		{/if}
	</div>
</section>
