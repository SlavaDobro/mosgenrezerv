<script lang="ts">
	import { routes } from '#lib/content.js';
	import { goToForm } from '#lib/ui.svelte.js';
</script>

<section class="section" aria-labelledby="routes-title">
	<div class="wrap">
		<h2 id="routes-title" class="headline">{routes.title}</h2>
		<p class="lede">{routes.lede}</p>

		<ul class="mt-9 grid gap-x-10 lg:grid-cols-3">
			{#each routes.items as item (item.id)}
				<li class="flex flex-col border-t-2 border-ink py-6">
					<h3 class="title">{item.title}</h3>
					<p class="mt-2 mb-5 text-mid">{item.text}</p>
					{#if item.interest}
						<button
							type="button"
							class="btn btn-outline btn-sm mt-auto self-start"
							onclick={() => goToForm(item.interest)}>{item.action}</button
						>
					{:else}
						<a href="#podbor" class="btn btn-outline btn-sm mt-auto self-start">{item.action}</a>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</section>
