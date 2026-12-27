<script lang="ts">
	import { onDestroy } from 'svelte';
	import { hero, house, outage, type Power } from '#lib/content.js';
	import HouseStage from './HouseStage.svelte';
	import KnitEdge from './KnitEdge.svelte';

	/*
	 * Первый экран: вязаный дом по центру и пуговица, которой посетитель сам
	 * отключает сеть. Темнеет, окна гаснут, запускается генератор, свет возвращается.
	 * Время сжато: на участке это занимает от 30 секунд до 3 минут.
	 */
	let power = $state<Power>('mains');
	const night = $derived(power !== 'mains');
	let timers: ReturnType<typeof setTimeout>[] = [];

	const rows = [
		{ key: 'grid', name: outage.tracks[0] },
		{ key: 'gen', name: outage.tracks[1] },
		{ key: 'home', name: outage.tracks[2] }
	] as const;

	/** Нить у строки: p — сеть, h — генератор, off — питания нет, blink — запускается. */
	const lamp = $derived({
		grid: power === 'mains' ? 'p' : 'off',
		gen: power === 'gen' ? 'h' : power === 'start' ? 'blink' : 'off',
		home: power === 'mains' ? 'p' : power === 'gen' ? 'h' : 'off'
	});

	function stop() {
		timers.forEach(clearTimeout);
		timers = [];
	}

	function toggle() {
		stop();
		if (power !== 'mains') {
			power = 'mains';
			return;
		}
		power = 'outage';
		timers = [setTimeout(() => (power = 'start'), 1100), setTimeout(() => (power = 'gen'), 3900)];
	}

	onDestroy(stop);
</script>

<section id="top" class={['hero', { 'on-dark': night }]}>
	<div class="wrap grid-hero">
		<h1 class="head">{hero.title}</h1>

		<div class="intro">
			<p class="lede-hero">{hero.lede}</p>
			<div class="actions">
				<a href="#zayavka" class="btn btn-primary">{hero.primary}</a>
				<a href="#podbor" class="btn btn-outline">{hero.secondary}</a>
			</div>
			<p class="note assure">{hero.assure}</p>
		</div>

		<div class="stage-cell"><HouseStage {power} /></div>

		<div class="panel" aria-labelledby="panel-title">
			<h2 id="panel-title" class="title">{house.panelTitle}</h2>
			<button type="button" class="switch" onclick={toggle}>
				<span class="coat" aria-hidden="true">
					<svg viewBox="0 0 88 88">
						<circle class="rim" cx="44" cy="44" r="43" />
						<circle class="face" cx="44" cy="44" r="33" />
						{#each [[34, 34], [54, 34], [34, 54], [54, 54]] as [x, y] (`${x}${y}`)}
							<circle class="hole" cx={x} cy={y} r="5" />
						{/each}
						<path class="thread" d="M34 34 54 54M54 34 34 54" />
					</svg>
				</span>
				<span>{night ? house.restore : house.cut}</span>
			</button>
			<p class="status" role="status" aria-live="polite">{house.status[power]}</p>
			<dl class="lamps">
				{#each rows as row (row.key)}
					<div class="row">
						<span class="lamp" data-c={lamp[row.key]} aria-hidden="true"></span>
						<dt>{row.name}</dt>
						<dd>{house.rows[row.key][power]}</dd>
					</div>
				{/each}
			</dl>
			<p class="note small">{house.note}</p>
		</div>
	</div>
</section>
<KnitEdge
	from={night ? 'var(--color-plum)' : 'var(--color-blush)'}
	to="var(--color-berry)"
	accent="var(--color-honey)"
	pattern="diamonds"
/>

<!-- три цифры на брусничном полотне -->
<div class="band">
	<dl class="wrap facts">
		{#each hero.facts as fact (fact.value)}
			<div>
				<dt>{fact.value}</dt>
				<dd class="note">{fact.label}</dd>
			</div>
		{/each}
	</dl>
</div>

<style>
	.hero {
		--fg: var(--color-ink);
		--fg-mid: var(--color-mid);
		background: var(--color-blush);
		color: var(--fg);
		padding-block: clamp(1.75rem, 1rem + 2vw, 2.75rem) 1.5rem;
		transition:
			background-color 600ms ease-out,
			color 600ms ease-out;
	}
	.hero:global(.on-dark) {
		--fg: var(--color-on-plum);
		--fg-mid: var(--color-on-plum-mid);
		background: var(--color-plum);
	}
	.head {
		grid-area: head;
		font-size: var(--text-display);
		line-height: 1.02;
		font-weight: 800;
		letter-spacing: -0.028em;
	}
	.intro {
		display: contents;
	}
	.lede-hero {
		grid-area: lede;
		font-size: 1.125rem;
		line-height: 1.55;
	}
	.actions {
		grid-area: actions;
		display: grid;
		gap: 0.75rem;
	}
	.assure {
		grid-area: assure;
		color: var(--fg-mid);
		transition: color 600ms ease-out;
	}
	.stage-cell {
		grid-area: stage;
		min-width: 0;
		--bleed: 1rem;
	}
	.panel {
		grid-area: panel;
	}

	/* телефон: заголовок, дом, пуговица, кнопки */
	.grid-hero {
		display: grid;
		gap: 1.25rem;
		grid-template-areas: 'head' 'lede' 'stage' 'panel' 'actions' 'assure';
	}

	.switch {
		display: inline-flex;
		align-items: center;
		gap: 1rem;
		margin-top: 0.75rem;
		padding: 0.25rem 1rem 0.25rem 0.25rem;
		border-radius: 999px;
		font-size: 1.1875rem;
		line-height: 1.2;
		font-weight: 700;
		text-align: start;
		cursor: pointer;
	}
	.coat {
		flex: none;
		width: 5.5rem;
		transition: rotate 450ms var(--ease-out-soft), scale 150ms ease-out;
	}
	.coat svg {
		display: block;
		width: 100%;
		filter: drop-shadow(0 5px 0 color-mix(in oklab, var(--color-honey-deep) 70%, #35142c));
	}
	.hero:global(.on-dark) .coat {
		rotate: 90deg;
	}
	.switch:active .coat {
		scale: 0.94;
	}
	.rim {
		fill: var(--color-honey);
	}
	.face {
		fill: var(--color-honey-deep);
	}
	.hole {
		fill: var(--color-ink);
	}
	.thread {
		stroke: var(--color-berry);
		stroke-width: 4.5;
		stroke-linecap: round;
	}

	.status {
		min-height: 3em;
		margin-top: 1rem;
		font-size: 1.0625rem;
		line-height: 1.5;
	}
	.lamps {
		display: grid;
		gap: 0.6rem;
		margin-top: 0.5rem;
	}
	.row {
		display: flex;
		align-items: baseline;
		gap: 0.6rem;
	}
	.row dt {
		font-weight: 700;
	}
	.row dd {
		color: var(--fg-mid);
	}
	/* узелок нити вместо лампочки */
	.lamp {
		flex: none;
		width: 0.95rem;
		height: 0.95rem;
		border: 3px solid currentColor;
		border-radius: 50%;
		transform: translateY(0.1rem);
		transition:
			background-color 200ms ease-out,
			border-color 200ms ease-out;
	}
	.lamp[data-c='p'] {
		border-color: var(--color-pine);
		background: var(--color-pine);
	}
	.lamp[data-c='h'],
	.lamp[data-c='blink'] {
		border-color: var(--color-honey);
		background: var(--color-honey);
	}
	.small {
		margin-top: 1rem;
		color: var(--fg-mid);
	}

	.band {
		background: var(--color-berry);
		color: var(--color-milk);
	}
	.facts {
		display: grid;
		gap: 1.75rem 3rem;
		padding-block: 1.75rem 2.25rem;
	}
	.facts dt {
		font-size: clamp(1.75rem, 1.3rem + 1.5vw, 2.5rem);
		line-height: 1.1;
		font-weight: 800;
		letter-spacing: -0.02em;
	}
	.facts dd {
		margin-top: 0.4rem;
		max-width: 34ch;
	}

	@media (prefers-reduced-motion: no-preference) {
		.lamp[data-c='blink'] {
			animation: blink 700ms ease-in-out infinite alternate;
		}
		@keyframes blink {
			from {
				opacity: 0.25;
			}
		}
	}
	@media (hover: hover) and (pointer: fine) {
		.switch:hover .coat {
			rotate: 12deg;
		}
		.hero:global(.on-dark) .switch:hover .coat {
			rotate: 78deg;
		}
	}

	@media (min-width: 480px) {
		.actions {
			grid-template-columns: auto auto;
			justify-content: start;
		}
	}
	@media (min-width: 640px) {
		.facts {
			grid-template-columns: 1.35fr 1fr 1fr;
		}
	}
	/* планшет: дом слева, пуговица справа */
	@media (min-width: 768px) {
		.grid-hero {
			grid-template-columns: minmax(0, 1fr) 15.5rem;
			grid-template-areas:
				'head head'
				'lede lede'
				'actions actions'
				'stage panel'
				'assure assure';
			column-gap: 1.5rem;
		}
		.lede-hero {
			max-width: 60ch;
		}
		.panel {
			align-self: center;
		}
	}
	/* широкий экран: заголовок по центру, под ним дом между текстом и пуговицей */
	@media (min-width: 1200px) {
		.grid-hero {
			grid-template-columns: 18rem minmax(0, 1fr) 15.5rem;
			grid-template-areas:
				'head head head'
				'intro stage panel';
			column-gap: 1.5rem;
			row-gap: 0;
		}
		.head {
			max-width: 17em;
			margin-inline: auto;
			text-align: center;
		}
		.intro {
			grid-area: intro;
			display: block;
			align-self: center;
		}
		.actions {
			grid-template-columns: minmax(0, 1fr);
			margin-top: 1.5rem;
		}
		.assure {
			margin-top: 1.25rem;
		}
		.stage-cell {
			--bleed: 1.5rem;
			margin-top: -1.5rem;
			/* на низком окне дом уменьшается, чтобы вместе с заголовком поместиться на экран */
			width: 100%;
			max-width: max(30rem, (100svh - 17rem) * 4 / 3);
			justify-self: center;
		}
	}
</style>
