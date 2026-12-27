<script lang="ts">
	import { asset } from '$app/paths';
	import { lead } from '#lib/content.js';
	import { site } from '#lib/site.js';
	import { goal } from '#lib/attribution.js';
	import { openModal } from '#lib/ui.svelte.js';
	import ContactLinks from './ContactLinks.svelte';
	import LeadForm from './LeadForm.svelte';
</script>

<section id="zayavka" class="section on-dark bg-plum text-on-plum" aria-labelledby="lead-title">
	<div class="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
		<div>
			<h2 id="lead-title" class="headline">{lead.title}</h2>
			<p class="lede text-on-plum-mid">{lead.lede}</p>

			<a
				href={site.phone.href}
				class="mt-7 inline-flex min-h-12 items-center text-[clamp(1.625rem,1.2rem+1.6vw,2.25rem)] leading-none font-extrabold tracking-[-0.02em] whitespace-nowrap text-honey tabular-nums no-underline"
				onclick={() => goal('call')}
				><span class="sr-only-live">Позвонить: </span>{site.phone.display}</a
			>
			<p class="mt-1 text-on-plum-mid">{site.region}, {site.hours}</p>

			<div class="mt-6"><ContactLinks /></div>
			<p class="mt-4">
				<a href="mailto:{site.email}" class="inline-flex min-h-11 items-center underline">{site.email}</a>
			</p>
			<button type="button" class="btn btn-honey mt-4" onclick={openModal}>{lead.callback}</button>
		</div>

		<div class="with-cat">
			<img
				class="cat"
				src={asset('img/knit-cat.webp')}
				width="640"
				height="600"
				alt={lead.catAlt}
				loading="lazy"
				decoding="async"
			/>
			<div class="patch form"><LeadForm variant="page" /></div>
		</div>
	</div>
</section>

<style>
	.with-cat {
		position: relative;
	}
	/* кот спит на верхнем крае нашивки */
	.cat {
		position: relative;
		z-index: 1;
		width: clamp(11rem, 8rem + 12vw, 17rem);
		height: auto;
		margin: 0 1.5rem -1.75rem auto;
	}
	.form {
		padding: clamp(1.75rem, 1.25rem + 2vw, 2.75rem);
		padding-top: clamp(2.5rem, 2rem + 2vw, 3.25rem);
	}
</style>
