<script lang="ts">
	import { onMount } from 'svelte';
	import { site, messengerLabels, type MessengerKey } from '#lib/site.js';
	import { attributionTag, goal } from '#lib/attribution.js';

	/* Ряд кнопок связи: мессенджеры и по желанию звонок. Стоит на антраците. */
	let { phone = false }: { phone?: boolean } = $props();

	const keys = (Object.keys(site.messengers) as MessengerKey[]).filter((k) => site.messengers[k]);

	// в WhatsApp можно передать первый текст: человеку он понятен, нам виден источник
	let waHref: string = $state(site.messengers.whatsapp);
	onMount(() => {
		if (!site.messengers.whatsapp) return;
		const text = `Здравствуйте! Пишу с сайта, интересует генератор с автозапуском.\n\n${attributionTag()}`;
		waHref = `${site.messengers.whatsapp}?text=${encodeURIComponent(text)}`;
	});
</script>

<ul class="flex flex-wrap gap-2">
	{#each keys as key (key)}
		<li>
			<a
				href={key === 'whatsapp' ? waHref : site.messengers[key]}
				target="_blank"
				rel="noopener"
				class="btn btn-outline btn-sm"
				onclick={() => goal(`msg_${key}`)}
				>{messengerLabels[key]}<span class="sr-only-live"> (откроется в новой вкладке)</span></a
			>
		</li>
	{/each}
	{#if phone}
		<li>
			<a href={site.phone.href} class="btn btn-outline btn-sm" onclick={() => goal('call')}
				>Позвонить</a
			>
		</li>
	{/if}
</ul>
