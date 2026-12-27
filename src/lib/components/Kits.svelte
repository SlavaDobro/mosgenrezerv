<script lang="ts">
	import { kits, kitLabel } from '#lib/content.js';
	import { houses } from '#lib/knit.js';
	import { quiz } from '#lib/quiz.js';
	import { goToForm, ui } from '#lib/ui.svelte.js';
	import Knit from './Knit.svelte';

	const yarn = {
		r: 'var(--color-berry)',
		w: 'var(--color-milk)',
		y: 'var(--color-honey)',
		d: 'var(--color-plum)',
		o: 'var(--color-berry)',
		p: 'var(--color-honey)',
		g: 'var(--color-plum-line)'
	};
	const lawn = { a: 'var(--color-rose)', b: 'var(--color-milk)' };
</script>

<section id="komplekty" class="section" aria-labelledby="kits-title">
	<div class="wrap">
		<h2 id="kits-title" class="headline">{kits.title}</h2>
		<p class="lede text-mid">{kits.lede}</p>

		<!-- домики стоят на одной полосе: чем больше дом, тем мощнее комплект -->
		<ul class="street">
			{#each kits.items as kit (kit.id)}
				{const picked = $derived(ui.pickedKit === kit.id)}
				<li>
					<div class="plot" aria-hidden="true">
						<div class="house"><Knit rows={houses[kit.id]} colors={yarn} size={12} /></div>
						<Knit rows={['aaaa', 'aaba', 'aaaa', 'baaa', 'aaaa']} colors={lawn} size={12} repeat />
					</div>
					<div class="info">
						{#if picked}
							<p class="mb-3 w-fit rounded-full bg-honey px-3 py-1 text-[0.9375rem] font-semibold">
								{quiz.result.badge}
							</p>
						{/if}
						<h3 class="text-[1.625rem] leading-tight font-bold tracking-[-0.015em]">{kit.house}</h3>
						<p class="mt-1 text-[1.0625rem] font-medium text-berry">{kit.power}</p>
						<p class="mt-3 text-mid">{kit.fits}</p>
						<p class="mt-auto pt-5">
							<span class="block text-[2.25rem] leading-none font-extrabold tracking-[-0.03em] tabular-nums"
								>{kit.price}</span
							>
							<span class="note mt-1.5 block text-mid">{kits.priceNote}</span>
						</p>
						<button
							type="button"
							class="btn mt-5 {picked ? 'btn-primary' : 'btn-dark'}"
							onclick={() => goToForm(`Комплект: ${kitLabel(kit)}`)}
						>
							Заказать комплект<span class="sr-only-live">: {kit.power}</span>
						</button>
					</div>
				</li>
			{/each}
		</ul>

		<!-- вшивная бирка, как на изнанке свитера -->
		<div class="patch label" style:--thread="var(--color-berry)">
			<h3 class="title">{kits.includesTitle}</h3>
			<ul>
				{#each kits.includes as item (item)}
					<li>{item}</li>
				{/each}
			</ul>
			<p class="font-semibold">{kits.terms}</p>
		</div>
	</div>
</section>

<style>
	.street {
		display: grid;
		gap: 3rem;
		margin-top: 2rem;
	}
	.street > li {
		display: flex;
		flex-direction: column;
	}
	.plot {
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
	}
	.house {
		padding-left: 1rem;
		margin-bottom: -2px;
	}
	.info {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		align-items: flex-start;
		padding-top: 1.25rem;
	}
	.label {
		display: grid;
		gap: 1.25rem 3rem;
		margin-top: clamp(3rem, 2rem + 3vw, 4.5rem);
		padding: clamp(1.75rem, 1rem + 3vw, 3rem);
	}
	.label ul {
		display: grid;
		gap: 0.75rem 2.5rem;
	}
	.label li {
		position: relative;
		padding-left: 1.75rem;
	}
	/* маркер списка — одна петля */
	.label li::before {
		content: '';
		position: absolute;
		left: 0;
		top: 0.35em;
		width: 1.1rem;
		height: 0.9rem;
		background: var(--color-berry);
		clip-path: path(
			'M8.800 14.400C4.200 13 .5 8.600.7 2.600.8-.8 5.900-.7 7.400 3c1.200 3.300 1.400 7 1.400 11.400C8.800 10 9 6.300 10.200 3 11.700-.7 16.800-.8 16.900 2.600c.2 6-3.500 10.400-8.100 11.800Z'
		);
	}
	@media (min-width: 640px) {
		.label ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 900px) {
		.street {
			grid-template-columns: 0.85fr 1fr 1.25fr;
			gap: 0;
		}
		.plot {
			height: 15rem;
		}
		.info {
			padding-right: 2.5rem;
		}
	}
	@media (min-width: 1024px) {
		.label {
			grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
		}
		.label p {
			grid-column: 2;
		}
	}
</style>
