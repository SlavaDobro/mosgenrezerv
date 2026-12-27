<script lang="ts">
	import { steps } from '#lib/content.js';
	import { digit } from '#lib/knit.js';
	import Knit from './Knit.svelte';

	/* лоскуты связаны из разной пряжи: a — фон, b — цифра */
	const yarn = [
		{ a: 'var(--color-berry)', b: 'var(--color-milk)' },
		{ a: 'var(--color-honey)', b: 'var(--color-plum)' },
		{ a: 'var(--color-plum)', b: 'var(--color-rose)' },
		{ a: 'var(--color-milk)', b: 'var(--color-berry)' }
	];
</script>

<section id="etapy" class="section bg-rose" aria-labelledby="steps-title">
	<div class="wrap">
		<h2 id="steps-title" class="headline">{steps.title}</h2>
		<p class="lede">{steps.lede}</p>

		<!-- шаги идут по порядку: лоскуты с цифрами висят на одной нитке -->
		<ol>
			{#each steps.items as step, i (step.title)}
				<li>
					<span class="peg" aria-hidden="true"></span>
					<div class="swatch" style:--tilt="{[-3, 2, -1.5, 3][i]}deg">
						<Knit rows={digit(String(i + 1))} colors={yarn[i]} size={12} />
					</div>
					<div>
						<h3 class="title"><span class="sr-only-live">Шаг {i + 1}. </span>{step.title}</h3>
						<p class="when">{step.when}</p>
						<p class="mt-2.5">{step.text}</p>
					</div>
				</li>
			{/each}
		</ol>
	</div>
</section>

<style>
	ol {
		display: grid;
		gap: 2.25rem;
		margin-top: 2.5rem;
	}
	li {
		position: relative;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 1.25rem;
	}
	/* нитка: на телефоне идёт вниз, на широком экране вбок */
	li::before {
		content: '';
		position: absolute;
		z-index: 0;
		left: 2.1rem;
		top: 0;
		bottom: -2.25rem;
		width: 4px;
		border-radius: 2px;
		background: var(--color-plum);
	}
	li:last-child::before {
		bottom: auto;
		height: 1rem;
	}
	/* прищепка держит лоскут на нитке */
	.peg {
		display: none;
	}
	.swatch {
		position: relative;
		z-index: 1;
		align-self: start;
		width: 4.5rem;
		border-radius: 8px;
		overflow: hidden;
		rotate: var(--tilt);
	}
	.swatch :global(svg) {
		width: 100%;
		height: auto;
	}
	.when {
		margin-top: 0.15rem;
		font-weight: 500;
	}
	@media (min-width: 1024px) {
		ol {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			gap: 2rem;
		}
		li {
			grid-template-columns: minmax(0, 1fr);
			align-content: start;
			padding-top: 1.25rem;
		}
		li::before,
		li:last-child::before {
			left: 0;
			right: -2rem;
			top: 0.75rem;
			bottom: auto;
			width: auto;
			height: 4px;
		}
		li:last-child::before {
			right: 0;
		}
		.peg {
			display: block;
			position: absolute;
			z-index: 2;
			left: 3.6rem;
			top: 0.3rem;
			width: 0.85rem;
			height: 2.1rem;
			border-radius: 4px;
			background: linear-gradient(var(--color-plum), var(--color-plum)) 0 58% / 100% 3px no-repeat var(--color-honey-deep);
		}
		.swatch {
			width: 6.75rem;
			margin-left: 0.75rem;
			transform-origin: top center;
		}
	}
</style>
