<script lang="ts">
	import { routes } from '#lib/content.js';
	import { goToForm } from '#lib/ui.svelte.js';
</script>

<section class="section" aria-labelledby="routes-title">
	<div class="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
		<div class="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
			<h2 id="routes-title" class="headline">{routes.title}</h2>
			<p class="lede text-mid">{routes.lede}</p>
		</div>

		<!-- три запроса: кому это подходит и какой следующий шаг -->
		<ul class="grid gap-y-10">
			{#each routes.items as item (item.id)}
				<li>
					<h3 class="text-[clamp(1.5rem,1.2rem+1.1vw,2.125rem)] leading-[1.12] font-bold tracking-[-0.015em]">
						{item.title}
					</h3>
					<p class="mt-2.5 max-w-[54ch] text-mid">{item.text}</p>
					{#if item.interest}
						<button type="button" class="go" onclick={() => goToForm(item.interest)}>{item.action}</button>
					{:else}
						<a href="#podbor" class="go">{item.action}</a>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	/* ссылка, подчёркнутая ниткой: строчка волной */
	.go {
		display: inline-flex;
		align-items: center;
		min-height: 3rem;
		margin-top: 0.4rem;
		font-size: 1.125rem;
		font-weight: 700;
		color: var(--color-berry);
		text-decoration: underline wavy;
		text-decoration-color: var(--color-honey-deep);
		text-decoration-thickness: 2px;
		text-underline-offset: 0.35em;
		cursor: pointer;
		transition: text-decoration-color 150ms ease-out;
	}
	@media (hover: hover) and (pointer: fine) {
		.go:hover {
			text-decoration-color: var(--color-berry);
		}
	}
</style>
