<script lang="ts">
	import { outage, type TrackState } from '#lib/content.js';

	const rows = [
		{ key: 'grid', name: outage.tracks[0] },
		{ key: 'gen', name: outage.tracks[1] },
		{ key: 'home', name: outage.tracks[2] }
	] as const;

	type Key = (typeof rows)[number]['key'];
	const label = (key: Key, state: TrackState) => outage.stateLabels[key][state];
	/** Уровень изменился относительно прошлого шага: на широком экране рисуем фронт. */
	const edge = (key: Key, i: number) => i > 0 && outage.phases[i - 1][key] !== outage.phases[i][key];
</script>

<section class="section bg-tape" aria-labelledby="outage-title">
	<div class="wrap">
		<h2 id="outage-title" class="headline">{outage.title}</h2>
		<p class="lede">{outage.lede}</p>

		<!-- временная диаграмма: три сигнала, четыре момента. Линия вверху значит «есть», внизу «нет» -->
		<ol class="chart mt-10 grid gap-y-10 lg:grid-cols-4">
			{#each outage.phases as phase, i (phase.title)}
				<li>
					<p class="pr-6 font-display text-[1.75rem] leading-none font-bold tabular-nums">{phase.time}</p>

					<div class="mt-4 grid gap-2" aria-hidden="true">
						{#each rows as row (row.key)}
							<div
								class={['level', { edge: edge(row.key, i) }]}
								data-track={row.key}
								data-state={phase[row.key]}
							>
								<span class="name">{row.name}</span>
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
	.level {
		--c: var(--color-ink);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		height: 2.75rem;
		padding-inline: 0.75rem;
		font-size: 0.875rem;
		line-height: 1.2;
		color: var(--color-mid);
		/* «нет»: линия сигнала лежит внизу */
		border-bottom: 3px solid var(--c);
		border-top: 3px solid transparent;
	}
	.level[data-track='gen'] {
		--c: var(--color-signal);
	}
	.name {
		font-weight: 600;
		color: var(--color-ink);
	}
	/* «есть»: линия поднята, под ней заливка */
	.level[data-state='on'] {
		border-top-color: var(--c);
		border-bottom-color: transparent;
		background: color-mix(in oklab, var(--c) 13%, transparent);
		color: var(--color-ink);
	}
	/* прогрев: генератор уже работает, но дом ещё не питает */
	.level[data-state='warm'] {
		border-top: 3px dashed var(--c);
		border-bottom-color: transparent;
		background: repeating-linear-gradient(
			-45deg,
			color-mix(in oklab, var(--c) 22%, transparent) 0 6px,
			transparent 6px 12px
		);
		color: var(--color-ink);
	}

	/* на широком экране уровни соседних шагов смыкаются в непрерывные линии */
	@media (min-width: 1024px) {
		.level.edge {
			box-shadow: inset 3px 0 0 var(--c);
		}
		li:not(:first-child) .name {
			display: none;
		}
		li:not(:first-child) .level {
			justify-content: flex-end;
		}
	}
</style>
