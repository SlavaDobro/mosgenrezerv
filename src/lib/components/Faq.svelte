<script lang="ts">
	import { faq } from '#lib/content.js';
	import Icon from './Icon.svelte';
</script>

<section id="voprosy" class="section section-rule" aria-labelledby="faq-title">
	<div class="wrap">
		<h2 id="faq-title" class="headline">{faq.title}</h2>

		<div class="mt-9 grid gap-y-10">
			{#each faq.groups as group (group.title)}
				<div class="grid gap-x-14 gap-y-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
					<h3 class="font-display text-[1.75rem] leading-[1.05] font-bold lg:pt-3">{group.title}</h3>
					<div class="border-t-2 border-ink">
						{#each group.items as item (item.q)}
							<details class="border-b border-line">
								<summary>
									<span>{item.q}</span>
									<span class="sign"><Icon name="plus" size={20} /></span>
								</summary>
								<div class="max-w-[68ch] pr-10 pb-6 text-mid">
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
	summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-height: 3.5rem;
		padding-block: 1rem;
		font-weight: 600;
		list-style: none;
		cursor: pointer;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	.sign {
		flex: none;
		color: var(--color-mid);
		transition: rotate 200ms var(--ease-out-soft);
	}
	details[open] .sign {
		rotate: 45deg;
		color: var(--color-signal-ink);
	}
	@media (hover: hover) and (pointer: fine) {
		summary:hover .sign {
			color: var(--color-ink);
		}
	}
</style>
