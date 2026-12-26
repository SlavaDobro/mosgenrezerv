<script lang="ts">
	import '../app.css';
	import { site } from '#lib/site.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	{#if site.draft}
		<meta name="robots" content="noindex, nofollow" />
	{/if}
</svelte:head>

{@render children()}
