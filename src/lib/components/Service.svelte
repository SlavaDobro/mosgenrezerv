<script lang="ts">
	import { asset } from '$app/paths';
	import { service } from '#lib/content.js';
</script>

<section id="servis" class="section border-t border-line" aria-labelledby="service-title">
	<div class="wrap grid items-start gap-x-14 gap-y-9 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
		<div>
			<h2 id="service-title" class="headline">{service.title}</h2>
			<p class="lede">{service.lede}</p>
		</div>

		<picture class="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:row-span-2">
			<source
				type="image/webp"
				srcset="{asset('img/panel-720.webp')} 720w, {asset('img/panel-1200.webp')} 1200w"
				sizes="(min-width: 1024px) 42vw, 100vw"
			/>
			<img
				src={asset('img/panel-1200.jpg')}
				width="1200"
				height="800"
				alt={service.imageAlt}
				loading="lazy"
				decoding="async"
				class="photo aspect-[3/2] w-full rounded-panel object-cover"
			/>
		</picture>

		<dl>
			{#each service.items as item (item.title)}
				<div class="border-t border-line py-5 last:pb-0">
					<dt class="title">{item.title}</dt>
					<dd class="mt-1.5 text-mid">{item.text}</dd>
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
