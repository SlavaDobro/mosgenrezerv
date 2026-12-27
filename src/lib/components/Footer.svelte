<script lang="ts">
	import { resolve } from '$app/paths';
	import { nav, site } from '#lib/site.js';

	let { home = '' }: { home?: string } = $props();
</script>

<footer class="on-dark bg-berry py-9 text-milk">
	<div class="wrap">
		<div class="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-1">
			<p>
				<span class="text-[1.375rem] leading-none font-extrabold tracking-[-0.02em]">{site.brand}</span>,
				{site.descriptor}
			</p>
			<p>{site.regionShort}, {site.hours}</p>
		</div>

		<!-- на телефоне меню в шапке нет: карта разделов живёт здесь -->
		<nav aria-label="Разделы страницы в подвале" class="mt-4">
			<ul class="flex flex-wrap gap-x-6">
				{#each [...nav, { href: '#zayavka', label: 'Заявка' }] as item (item.href)}
					<li>
						<a href="{home}{item.href}" class="link inline-flex min-h-11 items-center">{item.label}</a>
					</li>
				{/each}
			</ul>
		</nav>

		<p class="note mt-5">
			{site.legal.name}, ИНН {site.legal.inn}.
			<a href={resolve('/policy')} class="underline">Политика обработки персональных данных</a>
		</p>
	</div>
</footer>

<style>
	.link {
		text-decoration: none;
	}
	@media (hover: hover) and (pointer: fine) {
		.link:hover {
			text-decoration: underline;
		}
	}
</style>
