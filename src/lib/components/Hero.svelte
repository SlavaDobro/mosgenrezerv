<script lang="ts">
	import { onDestroy } from 'svelte';
	import { hero, house, outage, type Power } from '#lib/content.js';
	import HouseStage from './HouseStage.svelte';

	/*
	 * Первый экран: макет дома по центру и панель, на которой посетитель сам
	 * отключает сеть. Экран темнеет, окна гаснут, запускается генератор, свет возвращается.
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

	/** Цвет лампы: g — есть сеть, a — питание от генератора, r — нет, w — ждёт или запускается. */
	const lamp = $derived({
		grid: power === 'mains' ? 'g' : 'r',
		gen: power === 'gen' ? 'a' : power === 'start' ? 'blink' : 'w',
		home: power === 'mains' ? 'g' : power === 'gen' ? 'a' : 'r'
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

<section id="top" class={['hero', { 'on-plate': night }]}>
	<div class="wrap grid-hero">
		<h1 class="head font-display text-display font-extrabold">{hero.title}</h1>
		<p class="lede-hero">{hero.lede}</p>

		<div class="stage-cell"><HouseStage {power} /></div>

		<div class="panel on-plate" aria-labelledby="panel-title">
			<h2 id="panel-title" class="font-display text-[1.75rem] leading-none font-bold">{house.panelTitle}</h2>
			<dl class="lamps">
				{#each rows as row (row.key)}
					<div class="row">
						<span class="lamp" data-c={lamp[row.key]} aria-hidden="true"></span>
						<dt>{row.name}</dt>
						<dd>{house.rows[row.key][power]}</dd>
					</div>
				{/each}
			</dl>
			<p class="status" role="status" aria-live="polite">{house.status[power]}</p>
			<button type="button" class="btn switch" onclick={toggle}>
				{night ? house.restore : house.cut}
			</button>
			<p class="note mt-3 text-on-plate-soft">{house.note}</p>
		</div>

		<div class="actions">
			<div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
				<a href="#zayavka" class="btn btn-primary">{hero.primary}</a>
				<a href="#podbor" class="btn btn-outline">{hero.secondary}</a>
			</div>
			<p class="note assure">{hero.assure}</p>
		</div>
	</div>
</section>

<!-- три цифры как строки шильдика на оборудовании -->
<div class="wrap pb-(--section)">
	<dl class="plate">
		{#each hero.facts as fact (fact.value)}
			<div>
				<dt class="figure">{fact.value}</dt>
				<dd class="note mt-2 text-mid">{fact.label}</dd>
			</div>
		{/each}
	</dl>
</div>

<style>
	.hero {
		--bg: var(--color-ground);
		--fg: var(--color-ink);
		--fg-mid: var(--color-mid);
		background: var(--bg);
		color: var(--fg);
		padding-block: clamp(1.75rem, 1rem + 2.5vw, 3.5rem) clamp(2.5rem, 1.5rem + 3vw, 4rem);
		transition:
			background-color 600ms ease-out,
			color 600ms ease-out;
	}
	.hero:global(.on-plate) {
		--bg: var(--color-plate);
		--fg: var(--color-on-plate);
		--fg-mid: var(--color-on-plate-mid);
	}
	.head {
		grid-area: head;
		max-width: 16em;
	}
	.lede-hero {
		grid-area: lede;
		max-width: 46ch;
		color: var(--fg-mid);
		transition: color 600ms ease-out;
	}
	.assure {
		margin-top: 1.1rem;
		max-width: 46ch;
		color: var(--fg-mid);
		transition: color 600ms ease-out;
	}

	/* телефон: заголовок, дом, панель, кнопки */
	.grid-hero {
		display: grid;
		gap: 1.5rem;
		grid-template-areas: 'head' 'lede' 'stage' 'panel' 'actions';
	}
	.stage-cell {
		grid-area: stage;
		min-width: 0;
		--bleed: 1rem;
		margin-top: -1rem;
	}
	.panel {
		grid-area: panel;
	}
	.actions {
		grid-area: actions;
	}

	.panel {
		align-self: start;
		padding: 1.25rem;
		border: 1px solid var(--color-plate-line);
		border-radius: var(--radius-panel);
		background: var(--color-plate);
		color: var(--color-on-plate);
		transition: background-color 600ms ease-out;
	}
	.hero:global(.on-plate) .panel {
		background: var(--color-plate-raised);
	}
	.lamps {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr));
		margin-top: 1rem;
		border-top: 1px solid var(--color-plate-line);
	}
	.row {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: 0.75rem;
		align-items: center;
		padding-block: 0.7rem;
		border-bottom: 1px solid var(--color-plate-line);
	}
	.row dt {
		font-weight: 600;
		line-height: 1.2;
	}
	.row dd {
		grid-column: 2;
		font-size: var(--text-note);
		line-height: 1.3;
		color: var(--color-on-plate-mid);
	}
	.lamp {
		grid-row: span 2;
		width: 1.125rem;
		height: 1.125rem;
		border-radius: 50%;
		border: 2px solid var(--color-plate-ctrl);
		background: transparent;
		transition:
			background-color 200ms ease-out,
			border-color 200ms ease-out,
			box-shadow 200ms ease-out;
	}
	.lamp[data-c='g'] {
		border-color: var(--color-lamp-green);
		background: var(--color-lamp-green);
		box-shadow: 0 0 0 4px color-mix(in oklab, var(--color-lamp-green) 22%, transparent);
	}
	.lamp[data-c='a'],
	.lamp[data-c='blink'] {
		border-color: var(--color-lamp-amber);
		background: var(--color-lamp-amber);
		box-shadow: 0 0 0 4px color-mix(in oklab, var(--color-lamp-amber) 24%, transparent);
	}
	.lamp[data-c='r'] {
		border-color: var(--color-lamp-red);
		background: transparent;
	}
	.status {
		min-height: 3em;
		margin-top: 0.9rem;
		font-size: var(--text-note);
		line-height: 1.5;
	}
	/* выключатель: белая клавиша на чёрной панели, оранжевая кнопка на экране остаётся одна */
	.switch {
		width: 100%;
		margin-top: 0.5rem;
		background: var(--color-tape);
		border-color: var(--color-tape);
		color: var(--color-ink);
	}

	.plate {
		display: grid;
		border: 1.5px solid var(--color-ink);
		border-radius: var(--radius-panel);
		background: var(--color-tape);
	}
	.plate > div {
		padding: 1.25rem 1.5rem 1.4rem;
	}
	.plate > div + div {
		border-top: 1.5px solid var(--color-ink);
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
		.switch:hover {
			background: var(--color-on-plate-mid);
			border-color: var(--color-on-plate-mid);
		}
	}

	@media (min-width: 640px) {
		.plate {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.plate > div + div {
			border-top: 0;
			border-left: 1.5px solid var(--color-ink);
		}
	}
	/* планшет: текст и кнопки слева, дом справа, панель полосой под ними */
	@media (min-width: 768px) {
		.grid-hero {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			grid-template-areas:
				'head head'
				'lede stage'
				'actions stage'
				'panel panel';
			grid-template-rows: auto auto 1fr auto;
			column-gap: 2rem;
			align-items: start;
		}
	}
	/* широкий экран: дом по центру, слева текст, справа панель */
	@media (min-width: 1280px) {
		.grid-hero {
			--page: 86rem;
			grid-template-columns: minmax(0, 21rem) minmax(0, 1fr) 16.5rem;
			grid-template-areas:
				'head head head'
				'lede stage panel'
				'actions stage panel';
			grid-template-rows: auto auto 1fr;
			column-gap: 2rem;
		}
		.head {
			max-width: none;
		}
		/* над коньком в кадре пусто: поднимаем сцену к заголовку, чтобы дом целиком попал в первый экран */
		.stage-cell {
			--bleed: 1.75rem;
			margin-top: -3rem;
		}
	}
</style>
