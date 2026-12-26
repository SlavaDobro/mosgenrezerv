<script lang="ts">
	import { site } from '#lib/site.js';
	/* Временный знак: дом с горящим окном. Настоящий логотип даст заказчик. */
	let { descriptor = true }: { descriptor?: boolean } = $props();
</script>

<span class="flex items-center gap-2 sm:gap-2.5">
	<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" class="shrink-0">
		<rect width="28" height="28" rx="3" fill="var(--color-ink)" />
		<path d="M6 13.5 14 6.5l8 7V22H6z" fill="var(--color-tape)" />
		<rect x="11.5" y="14" width="5" height="5" fill="var(--color-signal)" />
	</svg>
	<span class="flex flex-col leading-none">
		<!-- на телефоне уже 375px, или если название длинное, оно встаёт в две строки и не выталкивает кнопки -->
		<span
			class="font-display text-[1.5rem] leading-[0.95] font-extrabold whitespace-nowrap max-sm:text-[1.375rem] max-[359px]:whitespace-normal"
			>{site.brand}</span
		>
		{#if descriptor}
			<span class="mt-1 hidden text-[0.75rem] text-mid xl:block">{site.descriptor}</span>
		{/if}
	</span>
</span>
