<script lang="ts">
	import '../app.css';
	import { hidden } from '#lib/site.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	{#if hidden}
		<meta name="robots" content="noindex, nofollow" />
	{/if}
</svelte:head>

{@render children()}
