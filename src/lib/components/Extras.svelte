<script lang="ts">
	import { extras } from '#lib/content.js';
</script>

<section id="ceny" class="section pt-0" aria-labelledby="extras-title">
	<div class="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
		<div>
			<h2 id="extras-title" class="headline">{extras.title}</h2>
			{#each extras.paragraphs as p (p)}
				<p class="mt-5 max-w-[56ch] text-mid">{p}</p>
			{/each}
		</div>

		<div class="lg:pt-2">
			<table class="w-full border-collapse">
				<caption class="sr-only-live">{extras.caption}</caption>
				<thead class="sr-only-live">
					<tr>
						<th scope="col">{extras.columns[0]}</th>
						<th scope="col">{extras.columns[1]}</th>
					</tr>
				</thead>
				<tbody>
					{#each extras.rows as [name, cost] (name)}
						<tr>
							<th scope="row">{name}</th>
							<td>{cost}</td>
						</tr>
					{/each}
				</tbody>
			</table>
			<p class="note mt-4 text-mid">{extras.note}</p>
		</div>
	</div>
</section>

<style>
	th,
	td {
		padding-block: 0.95rem;
		border-bottom: 2px dashed var(--color-line);
		vertical-align: baseline;
	}
	th {
		padding-right: 1.5rem;
		font-weight: 400;
		text-align: start;
	}
	td {
		font-size: 1.1875rem;
		font-weight: 700;
		text-align: end;
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}
	thead th {
		padding: 0;
		border: 0;
	}
</style>
