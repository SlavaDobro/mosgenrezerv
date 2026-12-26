<script lang="ts">
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { hero } from '#lib/content.js';

	/*
	 * Сцена первого экрана: посёлок со светом во всех домах, через секунду
	 * свет у соседей гаснет и остаётся один дом. Это один кадр поверх другого.
	 * Без JS и при «уменьшить движение» показываем сразу итоговый кадр.
	 */
	let lit: HTMLImageElement | undefined = $state();
	let phase: 'idle' | 'on' | 'out' | 'done' = $state('idle');

	onMount(() => {
		if (!lit || matchMedia('(prefers-reduced-motion: reduce)').matches) {
			phase = 'done';
			return;
		}
		const img = lit;
		let timer: ReturnType<typeof setTimeout>;
		const started = performance.now();
		const run = () => {
			// кадр догрузился слишком поздно: человек уже читает, сцену не проигрываем
			if (performance.now() - started > 2500) {
				phase = 'done';
				return;
			}
			phase = 'on';
			timer = setTimeout(() => (phase = 'out'), 1100);
		};
		const fail = () => (phase = 'done');
		if (img.complete) {
			if (img.naturalWidth > 0) run();
			else fail();
		} else {
			img.addEventListener('load', run, { once: true });
			img.addEventListener('error', fail, { once: true });
		}
		return () => clearTimeout(timer);
	});
</script>

<section id="top" class="on-steel relative isolate overflow-hidden bg-dusk text-on-steel">
	<div class="media">
		<picture>
			<source
				type="image/webp"
				srcset="{asset('img/hero-night-960.webp')} 960w, {asset('img/hero-night-1632.webp')} 1632w"
				sizes="100vw"
			/>
			<img
				src={asset('img/hero-night-1632.jpg')}
				width="1632"
				height="918"
				alt="Зимний вечер в коттеджном посёлке: во всех домах темно, свет горит только в одном"
				fetchpriority="high"
				decoding="async"
				class="frame"
			/>
		</picture>
		{#if phase !== 'done'}
			<picture aria-hidden="true">
				<source
					type="image/webp"
					srcset="{asset('img/hero-lit-960.webp')} 960w, {asset('img/hero-lit-1632.webp')} 1632w"
					sizes="100vw"
				/>
				<img
					bind:this={lit}
					src={asset('img/hero-lit-1632.jpg')}
					width="1632"
					height="918"
					alt=""
					decoding="async"
					class={['frame', 'lit', { on: phase === 'on', out: phase === 'out' }]}
					ontransitionend={() => phase === 'out' && (phase = 'done')}
				/>
			</picture>
		{/if}
		<div class="shade" aria-hidden="true"></div>
	</div>

	<div class="wrap content">
		<div class="max-w-[40rem]">
			<h1 class="max-w-[17ch] text-display font-bold tracking-[-0.025em]">{hero.title}</h1>
			<p class="mt-5 max-w-[52ch] text-on-steel-mid">{hero.lede}</p>
			<div class="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
				<a href="#zayavka" class="btn btn-primary">{hero.primary}</a>
				<a href="#podbor" class="btn btn-outline">{hero.secondary}</a>
			</div>
			<p class="note mt-5 max-w-[52ch] text-on-steel-mid">{hero.assure}</p>
		</div>
	</div>
</section>

<div class="border-b border-line">
	<dl class="wrap grid gap-x-10 sm:grid-cols-3">
		{#each hero.facts as fact (fact.value)}
			<div class="border-t border-line py-5 first:border-t-0 sm:border-t-0 sm:py-7">
				<dt class="text-title font-semibold tracking-[-0.01em] tabular-nums">{fact.value}</dt>
				<dd class="note mt-1 text-mid">{fact.label}</dd>
			</div>
		{/each}
	</dl>
</div>

<style>
	/* телефон: фото сверху, текст под ним; от 1024px фото на весь блок, текст поверх слева */
	.media {
		position: relative;
		height: min(46svh, 22rem);
	}
	.frame {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 74% 55%;
	}
	.shade {
		position: absolute;
		inset: 0;
		background: linear-gradient(to bottom, transparent 40%, var(--color-dusk) 100%);
	}
	.content {
		position: relative;
		margin-top: -2.5rem;
		padding-bottom: 2.75rem;
	}

	/* свет у соседей: пока .js нет или движение отключено, кадр не показываем */
	.lit {
		opacity: 0;
	}
	:global(.js) .lit.on,
	:global(.js) .lit.out {
		opacity: 1;
	}
	:global(.js) .lit.out {
		opacity: 0;
		transition: opacity 420ms ease-in;
	}

	@media (min-width: 1024px) {
		.media {
			position: absolute;
			inset: 0;
			height: auto;
			z-index: -1;
		}
		.frame {
			object-position: 60% 50%;
		}
		.shade {
			background:
				linear-gradient(
					to right,
					color-mix(in oklab, var(--color-dusk) 88%, transparent) 0%,
					color-mix(in oklab, var(--color-dusk) 62%, transparent) 32%,
					transparent 60%
				),
				linear-gradient(to top, color-mix(in oklab, var(--color-dusk) 60%, transparent), transparent 28%);
		}
		.content {
			margin-top: 0;
			display: flex;
			align-items: flex-end;
			min-height: min(44rem, calc(100svh - var(--header-h) - 7rem));
			padding-block: 5rem 4.5rem;
		}
	}
</style>
