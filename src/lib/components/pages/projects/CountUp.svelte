<!--
	Animated Numeric Counter (`CountUp.svelte`)

	Performance & Accessibility Improvements:
	- Uses `requestAnimationFrame` synchronized to the display refresh rate instead
	  of `setInterval(..., 16)`, preventing frame drift and wasted main-thread ticks.
	- Applies a smooth cubic ease-out curve (`1 - (1 - t)^3`) for natural deceleration.
	- Immediately displays the final value when `prefers-reduced-motion: reduce` is active.
-->
<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		/** Alias for `end` for backwards compatibility. */
		value?: number;
		/** Target integer to count up to. */
		end?: number;
		/** Animation duration in milliseconds. */
		duration?: number;
	}

	let { value = 0, end = 0, duration = 1600 }: Props = $props();

	const targetValue = $derived(end || value);
	let displayValue = $state(0);

	onMount(() => {
		const final = targetValue;

		// Respect OS reduced-motion preference by skipping the count-up animation
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || duration <= 0) {
			displayValue = final;
			return;
		}

		let frameId: number;
		const startTime = performance.now();

		const tick = (now: number) => {
			const elapsed = now - startTime;
			const linearProgress = Math.min(elapsed / duration, 1);
			// Cubic ease-out for smooth visual deceleration
			const easedProgress = 1 - Math.pow(1 - linearProgress, 3);

			displayValue = Math.round(easedProgress * final);

			if (linearProgress < 1) {
				frameId = requestAnimationFrame(tick);
			} else {
				displayValue = final;
			}
		};

		frameId = requestAnimationFrame(tick);

		return () => cancelAnimationFrame(frameId);
	});
</script>

<span>{displayValue}</span>
