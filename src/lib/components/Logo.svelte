<script lang="ts">
	import { site } from '#lib/site.js';
	/* Временный знак: окно со светом. Настоящий логотип даст заказчик. */
	let { descriptor = true }: { descriptor?: boolean } = $props();
</script>

<span class="flex items-center gap-2 sm:gap-2.5">
	<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" class="shrink-0">
		<rect width="28" height="28" rx="6" fill="var(--color-steel)" />
		<rect x="7" y="7" width="6" height="6" rx="1" fill="var(--color-lamp)" />
		<rect x="15" y="7" width="6" height="6" rx="1" fill="var(--color-steel-line)" />
		<rect x="7" y="15" width="6" height="6" rx="1" fill="var(--color-steel-line)" />
		<rect x="15" y="15" width="6" height="6" rx="1" fill="var(--color-steel-line)" />
	</svg>
	<span class="flex flex-col leading-none">
		<!-- на телефоне уже 375px, или если название длинное, оно встаёт в две строки и не выталкивает кнопки -->
		<span
			class="text-[1.0625rem] font-bold tracking-[-0.01em] whitespace-nowrap max-sm:text-[1rem] max-sm:leading-[1.1] max-sm:whitespace-normal max-[359px]:text-[0.9375rem]"
			>{site.brand}</span
		>
		{#if descriptor}
			<span class="mt-1 hidden text-[0.75rem] text-mid xl:block">{site.descriptor}</span>
		{/if}
	</span>
</span>
