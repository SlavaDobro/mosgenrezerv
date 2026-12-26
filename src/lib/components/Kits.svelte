<script lang="ts">
	import { kits, kitLabel } from '#lib/content.js';
	import { quiz } from '#lib/quiz.js';
	import { goToForm, ui } from '#lib/ui.svelte.js';
	import Icon from './Icon.svelte';
</script>

<section id="komplekty" class="section" aria-labelledby="kits-title">
	<div class="wrap">
		<h2 id="kits-title" class="headline">{kits.title}</h2>
		<p class="lede">{kits.lede}</p>

		<!-- три шильдика: размер дома, мощность, что потянет, цена -->
		<ul class="mt-10 grid gap-4 lg:grid-cols-3">
			{#each kits.items as kit (kit.id)}
				{const picked = $derived(ui.pickedKit === kit.id)}
				<li class={['kit', { 'is-picked': picked }]}>
					{#if picked}
						<p class="note mb-3 self-start rounded-[2px] bg-signal px-2 py-0.5 font-semibold">
							{quiz.result.badge}
						</p>
					{/if}
					<h3 class="font-display text-[2.5rem] leading-[0.95] font-bold">{kit.house}</h3>
					<p class="mt-3 flex items-center gap-2 font-semibold">
						<span class="size-2.5 shrink-0 bg-signal" aria-hidden="true"></span>{kit.power}
					</p>
					<p class="mt-4 mb-6 text-mid">{kit.fits}</p>

					<p class="mt-auto border-t border-ink pt-5">
						<span class="figure block text-[3rem]">{kit.price}</span>
						<span class="note mt-1 block text-mid">{kits.priceNote}</span>
					</p>
					<button
						type="button"
						class="btn mt-5 w-full {picked ? 'btn-primary' : 'btn-outline'}"
						onclick={() => goToForm(`Комплект: ${kitLabel(kit)}`)}
					>
						Заказать комплект<span class="sr-only-live">: {kit.power}</span>
					</button>
				</li>
			{/each}
		</ul>

		<div class="mt-12 grid gap-x-14 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
			<h3 class="font-display text-[1.75rem] leading-[1.05] font-bold">{kits.includesTitle}</h3>
			<div>
				<ul class="grid gap-x-10 gap-y-3 sm:grid-cols-2">
					{#each kits.includes as item (item)}
						<li class="flex gap-3">
							<span class="mt-[0.2rem] text-live"><Icon name="check" size={18} stroke={2.5} /></span>
							<span>{item}</span>
						</li>
					{/each}
				</ul>
				<p class="mt-6 border-t border-line pt-5 font-semibold">{kits.terms}</p>
			</div>
		</div>
	</div>
</section>

<style>
	.kit {
		display: flex;
		flex-direction: column;
		padding: 1.75rem 1.5rem 1.5rem;
		border: 1.5px solid var(--color-ink);
		border-radius: var(--radius-panel);
		background: var(--color-tape);
		transition:
			border-color 200ms ease-out,
			box-shadow 200ms ease-out;
	}
	.kit.is-picked {
		border-color: var(--color-signal-deep);
		box-shadow: 0 0 0 2px var(--color-signal);
	}
</style>
