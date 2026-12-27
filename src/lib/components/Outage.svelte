<script lang="ts">
	import { outage, type TrackState } from '#lib/content.js';
	import Knit from './Knit.svelte';

	const rows = [
		{ key: 'grid', name: outage.tracks[0] },
		{ key: 'gen', name: outage.tracks[1] },
		{ key: 'home', name: outage.tracks[2] }
	] as const;
	const thread = { grid: 's', gen: 'g', home: 'h' } as const;

	type Key = (typeof rows)[number]['key'];
	const label = (key: Key, state: TrackState) => outage.stateLabels[key][state];

	/** Полоса шарфа: есть питание — сплошная нить, греется — через петлю, нет — редкие петли. */
	function strip(key: Key, state: TrackState): string[] {
		const t = thread[key];
		if (state === 'on') return Array(4).fill(t.repeat(4));
		if (state === 'warm') return [`${t}.${t}.`, `.${t}.${t}`, `${t}.${t}.`, `.${t}.${t}`];
		return ['....', `.${t}..`, '....', '....'];
	}
	const scarf = (phase: (typeof outage.phases)[number]) => [
		'....',
		...rows.flatMap((r) => [...strip(r.key, phase[r.key]), '....'])
	];
	const colors = {
		'.': 'var(--color-plum-line)',
		s: 'var(--color-pine-soft)',
		g: 'var(--color-honey)',
		h: 'var(--color-rose)'
	};
</script>

<section class="section on-dark bg-plum text-on-plum" aria-labelledby="outage-title">
	<div class="wrap">
		<h2 id="outage-title" class="headline max-w-[18em]">{outage.title}</h2>
		<p class="lede text-on-plum-mid">{outage.lede}</p>

		<!-- шарф на четыре момента: три нити показывают, откуда питается дом -->
		<div class="scarf mt-10">
			<ol class="grid gap-y-12 lg:grid-cols-4">
				{#each outage.phases as phase (phase.title)}
					<li>
						<p class="mb-4 text-[1.375rem] leading-tight font-bold text-honey">{phase.time}</p>
						<div class="cloth" aria-hidden="true">
							<Knit rows={scarf(phase)} {colors} size={14} repeat />
							{#each rows as row, i (row.key)}
								<span class="tag" style:--i={i}>{row.name}: {label(row.key, phase[row.key])}</span>
							{/each}
						</div>
						<p class="sr-only-live">
							{#each rows as row (row.key)}{row.name}: {label(row.key, phase[row.key])}. {/each}
						</p>
						<div class="lg:pr-7">
							<h3 class="title mt-6">{phase.title}</h3>
							<p class="mt-2 text-on-plum-mid">{phase.text}</p>
						</div>
					</li>
				{/each}
			</ol>
		</div>
	</div>
</section>

<style>
	.cloth {
		position: relative;
	}
	/* бирка с подписью пришита посередине своей полосы */
	.tag {
		position: absolute;
		left: 0.9rem;
		/* ряд 11.2px: полоса занимает четыре ряда, перед ней один пустой */
		top: calc(11.2px * (3 + var(--i) * 5));
		translate: 0 -50%;
		padding: 0.2rem 0.6rem;
		border-radius: 5px;
		background: var(--color-milk);
		color: var(--color-ink);
		font-size: 0.875rem;
		line-height: 1.25;
		font-weight: 600;
		white-space: nowrap;
	}
	/* на телефоне у каждого куска своя бахрома, на широком экране она только по концам шарфа */
	.cloth::before,
	.cloth::after {
		content: '';
		position: absolute;
		top: 4px;
		bottom: 4px;
		width: 1.1rem;
		background: repeating-linear-gradient(to bottom, var(--color-plum-line) 0 6px, transparent 6px 11.2px);
	}
	.cloth::before {
		right: 100%;
		border-radius: 3px 0 0 3px;
	}
	.cloth::after {
		left: 100%;
	}
	@media (min-width: 1024px) {
		li:not(:first-child) .cloth::before,
		li:not(:last-child) .cloth::after {
			display: none;
		}
	}
</style>
