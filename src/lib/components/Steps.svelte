<script lang="ts">
	import { steps } from '#lib/content.js';
</script>

<section id="etapy" class="section" aria-labelledby="steps-title">
	<div class="wrap">
		<h2 id="steps-title" class="headline">{steps.title}</h2>
		<p class="lede">{steps.lede}</p>

		<!-- четыре шага идут по порядку, поэтому пронумерованы и стоят на одной шине, как клеммы -->
		<ol class="mt-10 grid gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
			{#each steps.items as step, i (step.title)}
				<li class="flex flex-col">
					<div class="rail" aria-hidden="true"><span class="terminal">{i + 1}</span></div>
					<div class="flex grow flex-col pt-5 pr-8">
						<h3 class="title"><span class="sr-only-live">Шаг {i + 1}. </span>{step.title}</h3>
						<p class="mt-2 mb-5 text-mid">{step.text}</p>
						<p class="note mt-auto self-start rounded-[2px] border border-ink bg-tape px-2.5 py-1">
							{step.when}
						</p>
					</div>
				</li>
			{/each}
		</ol>
	</div>
</section>

<style>
	.rail {
		display: flex;
		align-items: center;
		background: linear-gradient(var(--color-ink), var(--color-ink)) left center / 100% 2px no-repeat;
	}
	.terminal {
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: 2px;
		background: var(--color-ink);
		color: var(--color-tape);
		font-family: var(--font-display);
		font-size: 1.875rem;
		line-height: 1;
		font-weight: 700;
	}
</style>
