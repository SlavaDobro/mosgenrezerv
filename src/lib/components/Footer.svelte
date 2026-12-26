<script lang="ts">
	import { resolve } from '$app/paths';
	import { nav, site } from '#lib/site.js';

	let { home = '' }: { home?: string } = $props();
</script>

<footer class="on-plate border-t border-plate-line bg-plate py-10 text-on-plate-mid">
	<div class="wrap note">
		<div class="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2">
			<p>
				<span class="font-display text-[1.5rem] leading-none font-extrabold text-on-plate">{site.brand}</span>,
				{site.descriptor}
			</p>
			<p>{site.regionShort}, {site.hours}</p>
		</div>

		<!-- на телефоне меню в шапке нет: карта разделов живёт здесь -->
		<nav aria-label="Разделы страницы в подвале" class="mt-4">
			<ul class="flex flex-wrap gap-x-6">
				{#each [...nav, { href: '#zayavka', label: 'Заявка' }] as item (item.href)}
					<li>
						<a href="{home}{item.href}" class="link inline-flex min-h-11 items-center no-underline"
							>{item.label}</a
						>
					</li>
				{/each}
			</ul>
		</nav>

		<p class="mt-5 border-t border-plate-line pt-5">
			{site.legal.name}, ИНН {site.legal.inn}.
			<a href={resolve('/policy')} class="link underline">Политика обработки персональных данных</a>
		</p>
	</div>
</footer>

<style>
	.link {
		transition: color 150ms ease-out;
	}
	@media (hover: hover) and (pointer: fine) {
		.link:hover {
			color: var(--color-on-plate);
		}
	}
</style>
