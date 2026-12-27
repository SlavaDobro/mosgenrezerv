<script lang="ts">
	import { faq } from '#lib/content.js';
	import Icon from './Icon.svelte';
</script>

<section id="voprosy" class="section pt-0" aria-labelledby="faq-title">
	<div class="wrap">
		<h2 id="faq-title" class="headline">{faq.title}</h2>

		<div class="mt-8 grid gap-y-10">
			{#each faq.groups as group (group.title)}
				<div class="grid gap-x-16 gap-y-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,8fr)]">
					<h3 class="title text-berry lg:pt-4">{group.title}</h3>
					<div class="grid gap-2">
						{#each group.items as item (item.q)}
							<details>
								<summary>
									<span>{item.q}</span>
									<span class="sign"><Icon name="plus" size={22} stroke={3} /></span>
								</summary>
								<div class="answer">
									{#each item.a as p (p)}
										<p class="mt-3 first:mt-0">{p}</p>
									{/each}
								</div>
							</details>
						{/each}
					</div>
				</div>
			{/each}
		</div>
	</div>
</section>

<style>
	details {
		border-radius: 1.25rem;
		background: var(--color-milk);
	}
	summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-height: 3.75rem;
		padding: 0.9rem 1.25rem;
		border-radius: 1.25rem;
		font-size: 1.125rem;
		line-height: 1.35;
		font-weight: 600;
		list-style: none;
		cursor: pointer;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	.answer {
		max-width: 66ch;
		padding: 0.1rem 1.25rem 1.4rem;
	}
	.sign {
		flex: none;
		color: var(--color-berry);
		transition: rotate 200ms var(--ease-out-soft);
	}
	details[open] .sign {
		rotate: 45deg;
	}
	@media (hover: hover) and (pointer: fine) {
		summary:hover {
			color: var(--color-berry);
		}
	}
</style>
