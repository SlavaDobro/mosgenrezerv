<script lang="ts">
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { house, type Power, type SpotId } from '#lib/content.js';
	import type { HouseHandle } from '#lib/house/scene.js';
	import Icon from './Icon.svelte';

	/*
	 * Вязаный дом на первом экране. Сначала это картинка (она же запасной вид для телефона,
	 * браузера без WebGL и режима «меньше движения»). На компьютере с мышью
	 * картинку сама сменяет трёхмерная сцена, в остальных случаях её включает кнопка.
	 */
	let { power }: { power: Power } = $props();

	let host: HTMLDivElement | undefined = $state();
	let canvas: HTMLCanvasElement | undefined = $state();
	let mode: 'poster' | 'loading' | 'live' | 'failed' = $state('poster');
	let canLive = $state(false);
	/** Кадры «темно» и «от генератора» догружаем, когда страница уже показана. */
	let extra = $state(false);
	let spot: SpotId | null = $state(null);
	let handle: HouseHandle | undefined = $state.raw();
	let reduce = false;
	const dots: Partial<Record<SpotId, HTMLElement>> = $state({});

	const frame = $derived(power === 'mains' ? 'mains' : power === 'gen' ? 'gen' : 'dark');
	const active = $derived(house.spots.find((s) => s.id === spot));
	const frames = ['mains', 'dark', 'gen'] as const;

	function hasWebgl(): boolean {
		try {
			const c = document.createElement('canvas');
			return !!(c.getContext('webgl2') ?? c.getContext('webgl'));
		} catch {
			return false;
		}
	}

	async function start() {
		if (!host || !canvas || mode === 'loading' || mode === 'live') return;
		mode = 'loading';
		try {
			const { createHouse } = await import('#lib/house/scene.js');
			handle = await createHouse({
				canvas,
				host,
				url: asset('models/house.glb'),
				power,
				reduce,
				dots
			});
			mode = 'live';
			if (spot) handle.focus(spot);
			if (import.meta.env.DEV) (window as unknown as { __house?: HouseHandle }).__house = handle;
		} catch {
			mode = 'failed';
		}
	}

	function pick(id: SpotId | null) {
		spot = spot === id ? null : id;
		handle?.focus(spot);
	}

	$effect(() => {
		handle?.setPower(power);
	});

	onMount(() => {
		reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		canLive = hasWebgl();
		const auto = canLive && !reduce && matchMedia('(min-width: 768px) and (pointer: fine)').matches;
		const later = window.requestIdleCallback ?? ((fn: () => void) => setTimeout(fn, 600));
		later(() => {
			extra = true;
			if (auto) start();
		});
		return () => handle?.dispose();
	});
</script>

<div class="stage">
	<div bind:this={host} class="view" data-mode={mode}>
		{#if mode !== 'live'}
			{#each frames as name (name)}
				{#if name === 'mains' || extra}
					<img
						class={['poster', { on: frame === name }]}
						src={asset(`img/house-${name}.webp`)}
						width="1200"
						height="900"
						alt={frame === name ? house.alt[name] : ''}
						aria-hidden={frame === name ? undefined : 'true'}
						fetchpriority={name === 'mains' ? 'high' : undefined}
						decoding="async"
						draggable="false"
					/>
				{/if}
			{/each}
		{/if}
		<canvas bind:this={canvas} class={{ on: mode === 'live', near: spot !== null }} aria-hidden="true"></canvas>

		<!-- точки на самом доме: дублируют кнопки под сценой, поэтому скрыты от клавиатуры.
		     Стоят в разметке заранее: сцена двигает их за камерой и сама показывает -->
		{#each house.spots as s (s.id)}
			<button
				bind:this={dots[s.id]}
				type="button"
				class={['dot', { on: spot === s.id }]}
				tabindex="-1"
				aria-hidden="true"
				data-hidden
				title={s.label}
				onclick={() => pick(s.id)}
			></button>
		{/each}

		{#if active}
			<div class="callout">
				<p class="pr-9"><strong class="font-semibold">{active.label}.</strong> {active.text}</p>
				<button type="button" class="x" aria-label={house.closeSpot} onclick={() => pick(null)}>
					<Icon name="close" size={18} />
				</button>
			</div>
		{/if}
	</div>

	<div class="bar">
		<ul class="chips" aria-label={house.spotsTitle}>
			{#each house.spots as s (s.id)}
				<li>
					<button type="button" class="chip" aria-pressed={spot === s.id} onclick={() => pick(s.id)}
						>{s.label}</button
					>
				</li>
			{/each}
		</ul>

		<div class="tools">
			{#if mode === 'live'}
				<button type="button" class="tool" aria-label={house.turnLeft} onclick={() => handle?.rotate(-1)}>
					<Icon name="turn-left" size={18} />
				</button>
				<button type="button" class="tool" aria-label={house.turnRight} onclick={() => handle?.rotate(1)}>
					<Icon name="turn-right" size={18} />
				</button>
			{:else if canLive && mode !== 'failed'}
				<button type="button" class="tool wide" disabled={mode === 'loading'} onclick={start}>
					<Icon name="cube" size={18} />{mode === 'loading' ? house.loading : house.open3d}
				</button>
			{/if}
		</div>
	</div>

	<p class="note hint" role="status">
		{#if mode === 'live'}{house.dragHint}{:else if mode === 'failed'}{house.failed}{/if}
	</p>
</div>

<style>
	.view {
		position: relative;
		aspect-ratio: 4 / 3;
		/* сцена рисуется чуть шире колонки: коврик под домом выходит к тексту */
		margin-inline: calc(var(--bleed, 0px) * -1);
	}
	.poster,
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.poster {
		object-fit: contain;
		opacity: 0;
		transition: opacity 450ms ease-out;
		-webkit-user-select: none;
		user-select: none;
	}
	.poster.on {
		opacity: 1;
	}
	canvas {
		display: block;
		opacity: 0;
		pointer-events: none;
	}
	canvas.on {
		opacity: 1;
		pointer-events: auto;
	}
	canvas.near {
		/* при приближении дом доходит до края сцены: край растворяется, а не обрезается */
		-webkit-mask-image:
			linear-gradient(to right, transparent, #000 6%, #000 94%, transparent),
			linear-gradient(to bottom, transparent 4%, #000 18%, #000 94%, transparent);
		mask-image:
			linear-gradient(to right, transparent, #000 6%, #000 94%, transparent),
			linear-gradient(to bottom, transparent 4%, #000 18%, #000 94%, transparent);
		-webkit-mask-composite: source-in;
		mask-composite: intersect;
	}

	/* точки на доме есть только там, где есть мышь: на телефоне они слипаются, там работают кнопки ниже */
	.dot {
		display: none;
		position: absolute;
		top: 0;
		left: 0;
		width: 1.75rem;
		height: 1.75rem;
		margin: -0.875rem 0 0 -0.875rem;
		border-radius: 50%;
		cursor: pointer;
		transition: opacity 200ms ease-out;
	}
	@media (min-width: 768px) and (pointer: fine) {
		.dot {
			display: block;
		}
	}
	/* видимая точка меньше области нажатия */
	.dot::before {
		content: '';
		position: absolute;
		inset: 0.3125rem;
		border: 4px solid var(--color-ink);
		border-radius: 50%;
		background: var(--color-milk);
		transition:
			scale 150ms ease-out,
			background-color 150ms ease-out;
	}
	.dot.on::before {
		background: var(--color-honey);
		scale: 1.25;
	}
	.dot:global([data-hidden]) {
		opacity: 0;
		pointer-events: none;
	}

	.callout {
		position: absolute;
		inset: auto 0 0 0;
		max-width: 27rem;
		margin-inline: auto;
		padding: 1rem 1.25rem;
		border-radius: 1.25rem;
		background: var(--color-milk);
		color: var(--color-ink);
		font-size: 1rem;
		line-height: 1.45;
	}
	.x {
		position: absolute;
		top: 0.3rem;
		right: 0.3rem;
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		color: var(--color-mid);
		cursor: pointer;
	}

	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.6rem;
		margin-top: 0.5rem;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
	}
	.tools {
		display: flex;
		gap: 0.5rem;
	}
	.chip,
	.tool {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		min-height: 2.75rem;
		padding: 0.4rem 1rem;
		border-radius: 999px;
		background: color-mix(in oklab, var(--color-milk) 62%, transparent);
		font-size: var(--text-note);
		line-height: 1.2;
		font-weight: 500;
		color: inherit;
		cursor: pointer;
		transition:
			background-color 150ms ease-out,
			color 150ms ease-out,
			scale 150ms ease-out;
	}
	:global(.on-dark) .chip,
	:global(.on-dark) .tool {
		background: var(--color-plum-line);
	}
	.tool {
		min-width: 2.75rem;
		padding-inline: 0.6rem;
	}
	.tool.wide {
		padding-inline: 1.1rem;
		background: var(--color-ink);
		color: var(--color-milk);
		font-weight: 600;
	}
	.chip:active,
	.tool:not(:disabled):active {
		scale: 0.96;
	}
	.chip[aria-pressed='true'],
	:global(.on-dark) .chip[aria-pressed='true'] {
		background: var(--color-honey);
		color: var(--color-ink);
	}
	.tool:disabled {
		opacity: 0.6;
		cursor: default;
	}
	.hint {
		min-height: 1.5em;
		margin-top: 0.5rem;
		text-align: center;
		color: var(--fg-mid);
	}

	@media (hover: hover) and (pointer: fine) {
		.chip:not([aria-pressed='true']):hover,
		.tool:not(:disabled, .wide):hover {
			background: var(--color-milk);
			color: var(--color-ink);
		}
		.dot:hover::before {
			scale: 1.25;
		}
		.x:hover {
			color: var(--color-ink);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.poster {
			transition: none;
		}
	}
</style>
