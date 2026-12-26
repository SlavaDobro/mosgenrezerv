<script lang="ts">
	import { asset } from '$app/paths';
	import { system } from '#lib/content.js';
</script>

<section class="section border-t border-line" aria-labelledby="system-title">
	<div class="wrap grid items-start gap-x-14 gap-y-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
		<div class="lg:order-2">
			<h2 id="system-title" class="headline">{system.title}</h2>
			<p class="lede">{system.lede}</p>
		</div>

		<picture class="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:order-1 lg:row-span-2">
			<source
				type="image/webp"
				srcset="{asset('img/generator-720.webp')} 720w, {asset('img/generator-1200.webp')} 1200w"
				sizes="(min-width: 1024px) 42vw, 100vw"
			/>
			<img
				src={asset('img/generator-1200.jpg')}
				width="1200"
				height="900"
				alt={system.imageAlt}
				loading="lazy"
				decoding="async"
				class="photo aspect-[4/3] w-full rounded-panel object-cover"
			/>
		</picture>

		<dl class="lg:order-3">
			{#each system.parts as part (part.title)}
				<div class="border-t border-line py-5 last:pb-0">
					<dt class="title">{part.title}</dt>
					<dd class="mt-1.5 text-mid">{part.text}</dd>
				</div>
			{/each}
		</dl>
	</div>
</section>

<style>
	.photo {
		outline: 1px solid oklch(0 0 0 / 0.1);
		outline-offset: -1px;
	}
</style>
