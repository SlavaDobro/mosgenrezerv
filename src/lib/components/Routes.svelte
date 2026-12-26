<script lang="ts">
	import { routes } from '#lib/content.js';
	import { goToForm } from '#lib/ui.svelte.js';
</script>

<section class="section" aria-labelledby="routes-title">
	<div class="wrap">
		<h2 id="routes-title" class="headline">{routes.title}</h2>
		<p class="lede">{routes.lede}</p>

		<!-- три строки, как позиции переключателя: запрос, что это значит, следующий шаг -->
		<ul class="mt-10 border-t-2 border-ink">
			{#each routes.items as item (item.id)}
				<li
					class="grid items-center gap-x-10 gap-y-3 border-b border-line py-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_13rem] lg:py-7"
				>
					<h3 class="font-display text-[1.875rem] leading-[1.02] font-bold lg:text-[2.125rem]">
						{item.title}
					</h3>
					<p class="text-mid">{item.text}</p>
					{#if item.interest}
						<button
							type="button"
							class="btn btn-outline btn-sm justify-self-start lg:w-full"
							onclick={() => goToForm(item.interest)}>{item.action}</button
						>
					{:else}
						<a href="#podbor" class="btn btn-outline btn-sm justify-self-start lg:w-full">{item.action}</a>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</section>
