<script lang="ts">
	import { site } from '#lib/site.js';
	/* Временный знак: дом в шапке с помпоном. Настоящий логотип даст заказчик. */
	let { descriptor = true }: { descriptor?: boolean } = $props();
</script>

<span class="flex items-center gap-2.5">
	<svg width="38" height="40" viewBox="0 0 38 40" aria-hidden="true" class="shrink-0">
		<path d="M7 19h24v15a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4z" fill="var(--color-rose)" />
		<rect x="14.5" y="24" width="9" height="9" rx="2.5" fill="var(--color-honey)" />
		<path d="M19 7c2 0 3.300.9 4.800 2.400L32 17.500H6l8.200-8.100C15.700 7.900 17 7 19 7z" fill="var(--color-berry)" />
		<rect x="2" y="16" width="34" height="7" rx="3.500" fill="var(--color-berry-deep)" />
		<circle cx="19" cy="5.500" r="5" fill="var(--color-honey)" />
	</svg>
	<span class="flex flex-col">
		<!-- на телефоне уже 375px, или если название длинное, оно встаёт в две строки и не выталкивает кнопки -->
		<span
			class="text-[1.1875rem] leading-[1.05] font-extrabold tracking-[-0.02em] whitespace-nowrap max-sm:text-[1.0625rem] max-[389px]:whitespace-normal"
			>{site.brand}</span
		>
		{#if descriptor}
			<span class="mt-0.5 hidden text-[0.8125rem] leading-tight text-mid xl:block">{site.descriptor}</span>
		{/if}
	</span>
</span>
