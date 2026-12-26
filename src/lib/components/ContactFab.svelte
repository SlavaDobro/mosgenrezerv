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
	<div bind:this={menu} id="contact-menu" popover class="on-steel menu">
		<p class="note mb-3 text-on-steel-mid">Ответим {site.hours}</p>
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
	/* на телефоне кнопка без подписи, чтобы меньше закрывала текст */
	@media (max-width: 639px) {
		.trigger {
			width: 3rem;
			height: 3rem;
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
	.trigger {
		box-shadow:
			0 1px 2px oklch(0 0 0 / 0.2),
			0 8px 24px -8px oklch(0 0 0 / 0.35);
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
		border: 1px solid var(--color-steel-line);
		border-radius: var(--radius-panel);
		background: var(--color-steel);
		color: var(--color-on-steel);
		box-shadow: 0 16px 40px -12px oklch(0 0 0 / 0.45);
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
