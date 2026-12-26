<script lang="ts">
	import { site } from '#lib/site.js';
</script>

{#if site.draft}
	<p class="bg-lamp-wash px-(--gutter) py-1.5 text-center text-[0.8125rem] leading-snug text-lamp-ink">
		Черновик для согласования: название, телефон, цены и реквизиты временные.
	</p>
{/if}
