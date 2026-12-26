<script lang="ts">
	import { extras } from '#lib/content.js';
</script>

<section id="ceny" class="section bg-sunk" aria-labelledby="extras-title">
	<div class="wrap grid gap-x-14 gap-y-8 lg:grid-cols-2">
		<div>
			<h2 id="extras-title" class="headline">{extras.title}</h2>
			{#each extras.paragraphs as p (p)}
				<p class="mt-5 max-w-[58ch] text-mid first-of-type:mt-6">{p}</p>
			{/each}
		</div>

		<div>
			<table class="w-full border-collapse">
				<caption class="sr-only-live">{extras.caption}</caption>
				<thead>
					<tr class="note text-mid">
						<th scope="col" class="border-b border-line-strong py-3 pr-4 text-start font-normal"
							>{extras.columns[0]}</th
						>
						<th scope="col" class="border-b border-line-strong py-3 text-end font-normal"
							>{extras.columns[1]}</th
						>
					</tr>
				</thead>
				<tbody>
					{#each extras.rows as [name, cost] (name)}
						<tr>
							<th scope="row" class="border-b border-line py-3.5 pr-4 text-start font-normal">{name}</th>
							<td
								class="border-b border-line py-3.5 text-end font-semibold whitespace-nowrap tabular-nums"
								>{cost}</td
							>
						</tr>
					{/each}
				</tbody>
			</table>
			<p class="note mt-4 text-mid">{extras.note}</p>
		</div>
	</div>
</section>
