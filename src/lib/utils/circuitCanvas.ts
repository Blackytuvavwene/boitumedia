/**
 * Viewport-Aware Circuit Board Canvas Renderer (`circuitCanvas.ts`)
 *
 * Shared between `IntroSection.svelte` (homepage hero) and `HeroComponent.svelte`
 * (secondary page heroes) to eliminate code duplication and optimize Core Web Vitals:
 *
 * 1. **Non-Blocking Hydration & LCP**: Defers canvas initialization until the
 *    browser is idle (`requestIdleCallback`, with `setTimeout` fallback) so main-thread
 *    hydration and LCP image decoding complete without contention.
 * 2. **Zero Off-Screen CPU Burn (INP & Battery)**: Uses `IntersectionObserver` to
 *    pause the `requestAnimationFrame` loop whenever the hero scrolls out of view,
 *    and `document.visibilitychange` to pause when the browser tab is hidden.
 * 3. **Debounced `ResizeObserver`**: Tracks container dimension changes cleanly
 *    without thrashing layout on rapid window resize events.
 * 4. **Reactive Theme Awareness**: Reads `themeState.resolvedTheme` directly
 *    instead of querying `document.documentElement.classList` on every frame.
 */
import { themeState } from '$lib/stores/theme.svelte';

export interface CircuitCanvasOptions {
	/** Fallback canvas height (px) if parent measurement is unavailable. */
	fallbackHeight?: number;
	/** Minimum logical width used to calculate node density. */
	minWidthForDensity?: number;
	/** Pixels per node — larger values produce a sparser, lighter circuit graph. */
	densityDivisor?: number;
	/** Maximum Euclidean distance (px) between connected circuit nodes. */
	maxLinkDistance?: number;
	/** Maximum number of simultaneously traveling light pulses. */
	maxSignals?: number;
}

interface CircuitNode {
	x: number;
	y: number;
	size: number;
	pulse: number;
	pulseSpeed: number;
}

interface CircuitPath {
	start: { x: number; y: number };
	end: { x: number; y: number };
}

interface CircuitSignal {
	pathIndex: number;
	progress: number;
	speed: number;
	size: number;
}

/**
 * Mounts an animated electronic circuit background onto the given `<canvas>`.
 * Returns a cleanup function suitable for direct return from Svelte's `onMount`.
 */
export function mountCircuitCanvas(
	canvas: HTMLCanvasElement,
	options: CircuitCanvasOptions = {}
): () => void {
	if (typeof window === 'undefined') return () => {};

	const {
		fallbackHeight = 520,
		minWidthForDensity = 640,
		densityDivisor = 105,
		maxLinkDistance = 185,
		maxSignals = 20
	} = options;

	const ctx = canvas.getContext('2d');
	if (!ctx) return () => {};

	let animationFrameId: number | null = null;
	let idleHandle: number | ReturnType<typeof setTimeout> | null = null;
	let resizeTimer: ReturnType<typeof setTimeout> | null = null;
	let isDestroyed = false;
	let isInViewport = true;
	let isDocumentVisible = !document.hidden;

	let width = 0;
	let height = 0;
	let nodes: CircuitNode[] = [];
	let paths: CircuitPath[] = [];
	let signals: CircuitSignal[] = [];

	/** Rebuild circuit geometry whenever canvas dimensions change meaningfully. */
	const buildGraph = () => {
		nodes = [];
		paths = [];
		signals = [];

		const numNodes = Math.floor(Math.max(width, minWidthForDensity) / densityDivisor);

		for (let i = 0; i < numNodes; i++) {
			nodes.push({
				x: Math.random() * width,
				y: Math.random() * height,
				size: Math.random() * 3 + 2,
				pulse: Math.random() * Math.PI * 2,
				pulseSpeed: 0.02 + Math.random() * 0.03
			});
		}

		// Connect nearby nodes using 90-degree PCB-style orthogonal traces
		for (let i = 0; i < nodes.length; i++) {
			for (let j = i + 1; j < nodes.length; j++) {
				const n1 = nodes[i];
				const n2 = nodes[j];
				const dist = Math.hypot(n1.x - n2.x, n1.y - n2.y);
				if (dist < maxLinkDistance && Math.random() > 0.45) {
					const midX = n1.x;
					const midY = n2.y;
					paths.push({ start: { x: n1.x, y: n1.y }, end: { x: midX, y: midY } });
					paths.push({ start: { x: midX, y: midY }, end: { x: n2.x, y: n2.y } });
				}
			}
		}

		// Spawn glowing data pulses that traverse random trace segments
		const numSignals = Math.min(paths.length, maxSignals);
		for (let i = 0; i < numSignals; i++) {
			signals.push({
				pathIndex: Math.floor(Math.random() * paths.length),
				progress: Math.random(),
				speed: 0.003 + Math.random() * 0.006,
				size: Math.random() * 2 + 2
			});
		}
	};

	/** Sync canvas backing store dimensions to its parent container. */
	const syncSize = () => {
		const nextWidth = canvas.parentElement?.clientWidth || window.innerWidth;
		const nextHeight = canvas.parentElement?.clientHeight || fallbackHeight;

		if (Math.abs(nextWidth - width) < 4 && Math.abs(nextHeight - height) < 4) return;

		width = nextWidth;
		height = nextHeight;
		canvas.width = width;
		canvas.height = height;
		buildGraph();
	};

	/** Render a single animation frame using the active light/dark theme palette. */
	const renderFrame = () => {
		if (isDestroyed || !isInViewport || !isDocumentVisible) {
			animationFrameId = null;
			return;
		}

		ctx.clearRect(0, 0, width, height);

		const isDark = themeState.resolvedTheme === 'dark';
		const lineBaseColor = isDark ? 'rgba(0, 240, 255, 0.13)' : 'rgba(2, 132, 199, 0.15)';
		const nodeBaseColor = isDark ? '#00F0FF' : '#0284C7';
		const signalGlowColor = isDark ? '#38BDF8' : '#0284C7';

		// 1. Batch all static circuit traces into a single GPU stroke call
		ctx.lineWidth = 1.2;
		ctx.strokeStyle = lineBaseColor;
		ctx.beginPath();
		for (let i = 0; i < paths.length; i++) {
			const p = paths[i];
			ctx.moveTo(p.start.x, p.start.y);
			ctx.lineTo(p.end.x, p.end.y);
		}
		ctx.stroke();

		// 2. Render pulsing circuit pads/nodes
		for (let i = 0; i < nodes.length; i++) {
			const n = nodes[i];
			n.pulse += n.pulseSpeed;
			const glow = (Math.sin(n.pulse) + 1) / 2;

			ctx.beginPath();
			ctx.arc(n.x, n.y, n.size, 0, Math.PI * 2);
			ctx.fillStyle = nodeBaseColor;
			ctx.globalAlpha = 0.35 + glow * 0.45;
			ctx.fill();

			ctx.beginPath();
			ctx.arc(n.x, n.y, n.size + 3 + glow * 2, 0, Math.PI * 2);
			ctx.strokeStyle = nodeBaseColor;
			ctx.lineWidth = 0.8;
			ctx.globalAlpha = 0.2 * glow;
			ctx.stroke();
		}

		// 3. Advance and draw traveling signal pulses
		if (paths.length > 0) {
			for (let i = 0; i < signals.length; i++) {
				const s = signals[i];
				s.progress += s.speed;
				if (s.progress >= 1) {
					s.progress = 0;
					s.pathIndex = Math.floor(Math.random() * paths.length);
				}

				const p = paths[s.pathIndex];
				if (!p) continue;

				const curX = p.start.x + (p.end.x - p.start.x) * s.progress;
				const curY = p.start.y + (p.end.y - p.start.y) * s.progress;

				ctx.beginPath();
				ctx.arc(curX, curY, s.size + 4, 0, Math.PI * 2);
				ctx.fillStyle = signalGlowColor;
				ctx.globalAlpha = 0.25;
				ctx.fill();

				ctx.beginPath();
				ctx.arc(curX, curY, s.size, 0, Math.PI * 2);
				ctx.fillStyle = '#FFFFFF';
				ctx.globalAlpha = 0.92;
				ctx.fill();
			}
		}

		ctx.globalAlpha = 1.0;
		animationFrameId = requestAnimationFrame(renderFrame);
	};

	/** Start the animation loop only when visible and not already running. */
	const startLoop = () => {
		if (isDestroyed || !isInViewport || !isDocumentVisible || animationFrameId !== null) return;
		animationFrameId = requestAnimationFrame(renderFrame);
	};

	/** Pause the animation loop immediately to free main-thread & GPU resources. */
	const stopLoop = () => {
		if (animationFrameId !== null) {
			cancelAnimationFrame(animationFrameId);
			animationFrameId = null;
		}
	};

	// Pause rendering when the hero scrolls completely out of the viewport
	const intersectionObserver = new IntersectionObserver(
		(entries) => {
			isInViewport = entries[0]?.isIntersecting ?? true;
			if (isInViewport) {
				startLoop();
			} else {
				stopLoop();
			}
		},
		{ rootMargin: '50px 0px' }
	);
	intersectionObserver.observe(canvas);

	// Pause rendering when the browser tab is hidden or minimized
	const handleVisibilityChange = () => {
		isDocumentVisible = !document.hidden;
		if (isDocumentVisible) {
			startLoop();
		} else {
			stopLoop();
		}
	};
	document.addEventListener('visibilitychange', handleVisibilityChange);

	// Debounced ResizeObserver keeps canvas crisp without layout thrashing
	const resizeObserver = new ResizeObserver(() => {
		if (resizeTimer) clearTimeout(resizeTimer);
		resizeTimer = setTimeout(() => {
			if (!isDestroyed) syncSize();
		}, 150);
	});
	if (canvas.parentElement) {
		resizeObserver.observe(canvas.parentElement);
	}

	// Defer initialization until browser is idle so hydration & LCP paint finish first
	const init = () => {
		if (isDestroyed) return;
		syncSize();
		startLoop();
	};

	if (typeof window.requestIdleCallback === 'function') {
		idleHandle = window.requestIdleCallback(init, { timeout: 600 });
	} else {
		idleHandle = globalThis.setTimeout(init, 120);
	}

	return () => {
		isDestroyed = true;
		stopLoop();
		intersectionObserver.disconnect();
		resizeObserver.disconnect();
		document.removeEventListener('visibilitychange', handleVisibilityChange);
		if (resizeTimer) clearTimeout(resizeTimer);
		if (idleHandle !== null) {
			if (typeof idleHandle === 'number' && typeof window.cancelIdleCallback === 'function') {
				window.cancelIdleCallback(idleHandle);
			} else {
				clearTimeout(idleHandle);
			}
		}
	};
}
