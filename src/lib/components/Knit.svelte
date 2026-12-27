<script lang="ts">
	import { ROW, stitches, UNIT } from '#lib/knit.js';

	/*
	 * Кусок вязаного полотна. repeat — узор повторяется на всю ширину (полосы),
	 * иначе рисуется ровно столько петель, сколько в строках (цифры, домики).
	 */
	let {
		rows,
		colors,
		size = 14,
		repeat = false,
		class: cls = ''
	}: {
		rows: readonly string[];
		/** Знак узора → цвет нити. */
		colors: Record<string, string>;
		size?: number;
		repeat?: boolean;
		class?: string;
	} = $props();

	const id = $props.id();
	const cols = $derived(Math.max(...rows.map((r) => r.length)));
	const w = $derived(cols * size);
	const h = $derived(+(rows.length * size * ROW).toFixed(2));
	const paths = $derived(stitches([...rows]));
	/** Под петлями лежит та же нить потемнее: она видна в просветах. */
	const under = $derived(
		rows.map((row, r) => {
			const runs: { x: number; w: number; key: string }[] = [];
			[...row].forEach((ch, c) => {
				const last = runs.at(-1);
				if (last && last.key === ch) last.w += 1;
				else runs.push({ x: c, w: 1, key: ch });
			});
			return { y: r, runs: runs.filter((x) => x.key !== ' ') };
		})
	);
</script>

{#snippet fabric()}
	{#each under as line (line.y)}
		{#each line.runs as run (run.x)}
			<rect
				class="u"
				x={run.x * size}
				y={line.y * size * ROW}
				width={run.w * size + 0.3}
				height={size * ROW + 0.3}
				style:--k={colors[run.key]}
			/>
		{/each}
	{/each}
	<g transform="scale({size / UNIT})">
		{#each paths as p (p.key)}
			<path d={p.d} style:fill={colors[p.key]} class="t" />
		{/each}
	</g>
{/snippet}

{#if repeat}
	<svg class={['knit', cls]} width="100%" height={h} aria-hidden="true">
		<defs>
			<pattern {id} width={w} height={h} patternUnits="userSpaceOnUse">{@render fabric()}</pattern>
		</defs>
		<rect width="100%" height={h} fill="url(#{id})" />
	</svg>
{:else}
	<svg class={['knit', cls]} viewBox="0 0 {w} {h}" width={w} height={h} aria-hidden="true">
		{@render fabric()}
	</svg>
{/if}

<style>
	.knit {
		display: block;
	}
	.u {
		fill: color-mix(in oklab, var(--k) 80%, #35142c);
	}
	.t,
	.u {
		transition: fill 600ms ease-out;
	}
</style>
