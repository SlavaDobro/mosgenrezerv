<script lang="ts">
	import { lead } from '#lib/content.js';
	import { site } from '#lib/site.js';
	import { goal } from '#lib/attribution.js';
	import { openModal } from '#lib/ui.svelte.js';
	import ContactLinks from './ContactLinks.svelte';
	import LeadForm from './LeadForm.svelte';
</script>

<section id="zayavka" class="section on-plate bg-plate text-on-plate" aria-labelledby="lead-title">
	<div class="wrap grid gap-x-14 gap-y-9 lg:grid-cols-2">
		<div>
			<h2 id="lead-title" class="headline">{lead.title}</h2>
			<p class="lede">{lead.lede}</p>

			<dl class="mt-9 grid gap-6">
				<div>
					<dt class="note text-on-plate-soft">Телефон</dt>
					<dd class="mt-1">
						<a
							href={site.phone.href}
							class="inline-flex min-h-11 items-center font-display text-[2.5rem] leading-none font-bold tabular-nums no-underline"
							onclick={() => goal('call')}>{site.phone.display}</a
						>
					</dd>
				</div>
				<div>
					<dt class="note text-on-plate-soft">Написать</dt>
					<dd class="mt-2"><ContactLinks /></dd>
				</div>
				<div>
					<dt class="note text-on-plate-soft">Почта</dt>
					<dd>
						<a href="mailto:{site.email}" class="inline-flex min-h-11 items-center underline">{site.email}</a>
					</dd>
				</div>
				<div>
					<dt class="note text-on-plate-soft">Работаем</dt>
					<dd class="mt-1">{site.region}, {site.hours}</dd>
				</div>
			</dl>

			<button type="button" class="btn btn-outline mt-7" onclick={openModal}>{lead.callback}</button>
		</div>

		<div class="rounded-panel lg:self-start lg:border lg:border-plate-line lg:bg-plate-raised lg:p-8">
			<LeadForm variant="page" />
		</div>
	</div>
</section>
