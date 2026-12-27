<script lang="ts">
	import { onMount } from 'svelte';
	import { site } from '#lib/site.js';
	import ContactLinks from './ContactLinks.svelte';
	import Icon from './Icon.svelte';

	/*
	 * Плавающая кнопка «Написать». Прячется на первом экране и у формы заявки:
	 * там те же контакты уже на виду, а кнопка закрывала бы поля.
	 */
	let hidden = $state(true);
	let menu: HTMLElement | undefined = $state();
	const hasAny = Object.values(site.messengers).some(Boolean);

	onMount(() => {
		const targets = [document.getElementById('top'), document.getElementById('zayavka')].filter(
			(el): el is HTMLElement => !!el
		);
		const visible = new Set<Element>();
		const io = new IntersectionObserver(
			(entries) => {
				for (const e of entries) {
					if (e.isIntersecting) visible.add(e.target);
					else visible.delete(e.target);
				}
				hidden = visible.size > 0;
				if (hidden) menu?.hidePopover?.();
			},
			{ rootMargin: '0px 0px -35% 0px' }
		);
		targets.forEach((t) => io.observe(t));
		return () => io.disconnect();
	});
</script>

{#if hasAny}
	<div class={['fab', { 'is-hidden': hidden }]}>
		<button
			type="button"
			class="btn btn-dark trigger"
			popovertarget="contact-menu"
			tabindex={hidden ? -1 : 0}
		>
			<Icon name="message" size={20} /><span class="label">Написать</span>
		</button>
	</div>
	<div bind:this={menu} id="contact-menu" popover class="menu">
		<p class="note mb-3 text-mid">Ответим {site.hours}</p>
		<ContactLinks phone />
	</div>
{/if}

<style>
	.fab {
		position: fixed;
		right: max(1rem, env(safe-area-inset-right, 0px));
		bottom: calc(1rem + env(safe-area-inset-bottom, 0px));
		z-index: 30;
		transition:
			opacity 200ms ease-out,
			translate 200ms ease-out,
			visibility 200ms;
	}
	.fab.is-hidden {
		opacity: 0;
		translate: 0 12px;
		visibility: hidden;
		pointer-events: none;
	}
	/* подпись видна только там, где сбоку от текста есть свободное поле: иначе кнопка закрывает цены */
	@media (max-width: 1599px) {
		.trigger {
			width: 3.5rem;
			height: 3.5rem;
			padding: 0;
		}
		.label {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
	}
	/* светлая кайма отделяет кнопку от тёмных блоков, над которыми она проезжает */
	.trigger {
		flex: none;
		border-color: var(--color-milk);
		border-radius: 999px;
	}
	.menu {
		position: fixed;
		inset: auto;
		right: max(1rem, env(safe-area-inset-right, 0px));
		bottom: calc(4.75rem + env(safe-area-inset-bottom, 0px));
		left: auto;
		top: auto;
		width: max-content;
		max-width: calc(100vw - 2rem);
		margin: 0;
		padding: 1rem;
		border: 3px solid var(--color-ink);
		border-radius: 1.25rem;
		background: var(--color-milk);
		color: var(--color-ink);
	}
	@media (prefers-reduced-motion: no-preference) {
		.menu:popover-open {
			animation: menu-in 200ms var(--ease-out-soft) both;
			transform-origin: bottom right;
		}
		@keyframes menu-in {
			from {
				opacity: 0;
				scale: 0.97;
				translate: 0 8px;
			}
		}
	}
</style>
