<script lang="ts">
	import { steps } from '#lib/content.js';
</script>

<section id="etapy" class="section" aria-labelledby="steps-title">
	<div class="wrap">
		<h2 id="steps-title" class="headline">{steps.title}</h2>
		<p class="lede">{steps.lede}</p>

		<ol class="mt-9 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
			{#each steps.items as step, i (step.title)}
				<li class="flex flex-col border-t-2 border-ink py-6">
					<p class="flex items-baseline gap-3">
						<span class="text-figure font-semibold text-line-strong tabular-nums" aria-hidden="true"
							>{i + 1}</span
						>
						<span class="title"><span class="sr-only-live">Шаг {i + 1}. </span>{step.title}</span>
					</p>
					<p class="mt-2 mb-5 text-mid">{step.text}</p>
					<p class="note mt-auto self-start rounded-[4px] bg-sunk px-2.5 py-1">{step.when}</p>
				</li>
			{/each}
		</ol>
	</div>
</section>
