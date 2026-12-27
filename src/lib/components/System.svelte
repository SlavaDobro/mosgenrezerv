<script lang="ts">
	import { asset } from '$app/paths';
	import { system } from '#lib/content.js';
</script>

<section class="section bg-teal" aria-labelledby="system-title">
	<div class="wrap">
		<h2 id="system-title" class="headline max-w-[16em]">{system.title}</h2>
		<p class="lede">{system.lede}</p>

		<ul class="parts">
			{#each system.parts as part (part.title)}
				<li>
					<img
						src={asset(`img/${part.image}`)}
						width="640"
						height="640"
						alt={part.alt}
						loading="lazy"
						decoding="async"
					/>
					<div>
						<h3 class="title text-[1.5rem]">{part.title}</h3>
						<p class="mt-2">{part.text}</p>
					</div>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.parts {
		display: grid;
		gap: 2.5rem 3.5rem;
		margin-top: 2.5rem;
	}
	.parts li {
		display: grid;
		gap: 0.75rem;
		align-items: center;
	}
	img {
		width: min(100%, 14rem);
		height: auto;
	}
	@media (min-width: 560px) {
		.parts li {
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
			gap: 1.5rem;
		}
		img {
			width: 100%;
		}
	}
	/* пары стоят уступом: правая колонка ниже левой */
	@media (min-width: 1024px) {
		.parts {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.parts li:nth-child(even) {
			translate: 0 3.5rem;
		}
		.parts {
			padding-bottom: 3.5rem;
		}
	}
</style>
