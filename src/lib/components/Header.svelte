<script lang="ts">
	import { nav, site } from '#lib/site.js';
	import { openModal } from '#lib/ui.svelte.js';
	import { goal } from '#lib/attribution.js';
	import Icon from './Icon.svelte';
	import Logo from './Logo.svelte';
</script>

<header class="sticky top-0 z-40 bg-milk">
	<div class="wrap flex h-(--header-h) items-center gap-2 sm:gap-3 xl:gap-5">
		<a
			href="#top"
			class="shrink-0 text-ink no-underline max-sm:min-w-0 max-sm:shrink"
			aria-label="{site.brand}: в начало страницы"
		>
			<Logo />
		</a>

		<nav aria-label="Разделы страницы" class="ml-auto hidden lg:block">
			<ul class="flex gap-3 xl:gap-6">
				{#each nav as item (item.href)}
					<li>
						<a href={item.href} class="nav-link flex min-h-11 items-center text-[0.9375rem] font-medium text-ink no-underline xl:text-[1rem]"
							>{item.label}</a
						>
					</li>
				{/each}
			</ul>
		</nav>

		<!-- точный указатель: номер текстом и ссылка «заказать звонок» -->
		<div class="phone-full ml-auto flex-col items-end leading-tight lg:ml-2">
			<a
				href={site.phone.href}
				class="inline-flex min-h-6 items-center text-[1rem] font-bold whitespace-nowrap xl:text-[1.0625rem] text-ink tabular-nums no-underline"
				onclick={() => goal('call')}>{site.phone.display}</a
			>
			<button
				type="button"
				class="callback inline-flex min-h-6 cursor-pointer items-center text-[0.875rem] text-mid underline underline-offset-2"
				onclick={openModal}>Заказать звонок</button
			>
		</div>
		<!-- палец: звонок кнопкой 44×44 -->
		<a
			href={site.phone.href}
			class="phone-compact ml-auto size-11 shrink-0 place-items-center rounded-[0.875rem] border-2 border-ink text-ink"
			aria-label="Позвонить: {site.phone.display}"
			onclick={() => goal('call')}
		>
			<Icon name="phone" size={20} />
		</a>

		<!-- между 1024 и 1280 рядом стоит меню, поэтому подпись короткая -->
		<a href="#zayavka" class="btn btn-dark btn-sm shrink-0 whitespace-nowrap">
			<span class="sm:hidden lg:inline xl:hidden">Заявка</span>
			<span class="hidden sm:inline lg:hidden xl:inline">Оставить заявку</span>
		</a>
	</div>
</header>

<style>
	.phone-full {
		display: flex;
	}
	.phone-compact {
		display: none;
	}
	/* сенсорный ввод или узкий экран: вместо номера кнопка звонка */
	@media (pointer: coarse), (max-width: 639px) {
		.phone-full {
			display: none;
		}
		.phone-compact {
			display: grid;
		}
	}
	.nav-link,
	.callback {
		transition: color 150ms ease-out;
	}
	@media (hover: hover) and (pointer: fine) {
		.nav-link:hover,
		.callback:hover {
			color: var(--color-ink);
		}
		.nav-link:hover {
			text-decoration: underline;
			text-decoration-thickness: 3px;
			text-underline-offset: 0.4em;
			text-decoration-color: var(--color-honey);
		}
	}
</style>
