<script lang="ts">
	import { service } from '#lib/content.js';
</script>

<section id="servis" class="section" aria-labelledby="service-title">
	<div class="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
		<div>
			<h2 id="service-title" class="headline">{service.title}</h2>
			<p class="lede text-mid">{service.lede}</p>
		</div>
		<dl class="grid gap-7">
			{#each service.items as item (item.title)}
				<div>
					<dt class="title">{item.title}</dt>
					<dd class="mt-1.5 text-mid">{item.text}</dd>
				</div>
			{/each}
		</dl>
	</div>
</section>
