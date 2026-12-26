<script lang="ts">
	import { outage, type TrackState } from '#lib/content.js';
	import { inview } from '#lib/motion.js';

	const rows = [
		{ key: 'grid', name: outage.tracks[0] },
		{ key: 'gen', name: outage.tracks[1] },
		{ key: 'home', name: outage.tracks[2] }
	] as const;

	const label = (key: (typeof rows)[number]['key'], state: TrackState) =>
		outage.stateLabels[key][state];
</script>

<section class="section border-t border-line" aria-labelledby="outage-title">
	<div class="wrap">
		<h2 id="outage-title" class="headline">{outage.title}</h2>
		<p class="lede">{outage.lede}</p>

		<ol class="mt-10 grid gap-y-10 lg:grid-cols-4">
			{#each outage.phases as phase, i (phase.title)}
				<li class="reveal" style="--i: {i}" {@attach inview()}>
					<p class="pr-6 text-title font-semibold tracking-[-0.01em] tabular-nums">{phase.time}</p>

					<!-- три линии: кто в этот момент питает дом -->
					<div class="mt-4 grid gap-1" aria-hidden="true">
						{#each rows as row (row.key)}
							<div class="bar" data-track={row.key} data-state={phase[row.key]}>
								<span class="font-semibold">{row.name}</span>
								<span>{label(row.key, phase[row.key])}</span>
							</div>
						{/each}
					</div>
					<p class="sr-only-live">
						{#each rows as row (row.key)}{row.name}: {label(row.key, phase[row.key])}. {/each}
					</p>

					<div class="pr-6">
						<h3 class="title mt-5">{phase.title}</h3>
						<p class="mt-2 text-mid">{phase.text}</p>
					</div>
				</li>
			{/each}
		</ol>
	</div>
</section>

<style>
	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		min-height: 2.25rem;
		padding: 0.3rem 0.75rem;
		font-size: 0.875rem;
		line-height: 1.2;
		border: 1px dashed var(--color-line-strong);
		color: var(--color-mid);
		border-radius: 4px;
	}
	.bar[data-state='on'] {
		border: 1px solid var(--color-ink);
		background: var(--color-ink);
		color: var(--color-paper);
	}
	.bar[data-state='warm'] {
		border: 1px solid var(--color-ink);
		color: var(--color-paper);
		background: repeating-linear-gradient(
			-45deg,
			var(--color-ink) 0 8px,
			var(--color-steel-raised) 8px 16px
		);
	}
	/* жёлтый на сайте значит одно: в доме есть свет */
	.bar[data-track='home'][data-state='on'] {
		border-color: var(--color-lamp);
		background: var(--color-lamp);
		color: var(--color-ink);
	}

	/* на широком экране полосы соседних шагов смыкаются в непрерывные линии */
	@media (min-width: 1024px) {
		.bar {
			border-radius: 0;
			border-inline-width: 0;
		}
		li:first-child .bar {
			border-start-start-radius: 4px;
			border-end-start-radius: 4px;
			border-inline-start-width: 1px;
		}
		li:last-child .bar {
			border-start-end-radius: 4px;
			border-end-end-radius: 4px;
			border-inline-end-width: 1px;
		}
	}
</style>
