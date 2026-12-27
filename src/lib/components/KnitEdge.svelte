<script lang="ts">
	import { edges } from '#lib/knit.js';
	import Knit from './Knit.svelte';

	/* Стык двух блоков: нить верхнего цвета переходит в нить нижнего, как на свитере. */
	let {
		from,
		to,
		accent,
		pattern = 'peaks'
	}: { from: string; to: string; accent: string; pattern?: keyof typeof edges } = $props();
</script>

<div class="edge">
	<Knit rows={edges[pattern]} colors={{ a: from, b: to, c: accent }} size={16} repeat />
</div>

<style>
	/* стык заходит на соседние блоки на волос, чтобы между ними не просвечивала щель */
	.edge {
		margin-block: -1px;
		overflow: hidden;
	}
</style>
