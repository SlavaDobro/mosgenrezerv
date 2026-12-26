<script lang="ts">
	import { service } from '#lib/content.js';
</script>

<section id="servis" class="section section-rule" aria-labelledby="service-title">
	<div class="wrap">
		<h2 id="service-title" class="headline">{service.title}</h2>
		<p class="lede">{service.lede}</p>

		<dl class="mt-10 grid gap-x-10 lg:grid-cols-3">
			{#each service.items as item (item.title)}
				<div class="border-t-2 border-ink py-5 lg:pb-0">
					<dt class="title">{item.title}</dt>
					<dd class="mt-2 text-mid">{item.text}</dd>
				</div>
			{/each}
		</dl>
	</div>
</section>
