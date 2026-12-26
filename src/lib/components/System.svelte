<script lang="ts">
	import { outage, system } from '#lib/content.js';

	const [grid, gen, home] = outage.tracks;
</script>

<section class="section" aria-labelledby="system-title">
	<div class="wrap grid items-start gap-x-14 gap-y-9 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
		<div class="lg:col-span-2">
			<h2 id="system-title" class="headline">{system.title}</h2>
			<p class="lede">{system.lede}</p>
		</div>

		<!-- однолинейная схема: цифры на ней те же, что в списке справа -->
		<svg
			class="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]"
			viewBox="0 0 560 380"
			role="img"
			aria-label={system.diagramAlt}
		>
			<g fill="none" stroke="var(--color-ink)" stroke-width="2.5" stroke-linecap="square">
				<!-- сеть: опора с траверсой -->
				<path d="M56 62v96M36 78h40" />
				<!-- линия от сети к щиту и от щита в дом -->
				<path d="M56 110h154M330 110h136" />
				<!-- щит автоматики с переключателем -->
				<rect x="210" y="70" width="120" height="80" rx="3" fill="var(--color-tape)" />
				<path d="M232 110h20l34-16M290 110h18" />
				<!-- дом -->
				<path d="M466 150V98l34-28 34 28v52z" fill="var(--color-tape)" />
			</g>
			<circle cx="252" cy="110" r="4" fill="var(--color-ink)" />
			<circle cx="290" cy="110" r="4" fill="var(--color-ink)" />
			<rect x="490" y="112" width="20" height="20" fill="var(--color-signal)" />

			<g fill="none" stroke="var(--color-signal)" stroke-width="2.5" stroke-linecap="square">
				<!-- кабель от генератора к щиту -->
				<path d="M270 150v102" />
				<!-- генератор -->
				<rect x="218" y="252" width="104" height="64" rx="3" fill="var(--color-tape)" />
				<path d="M240 272h60M240 284h60M240 296h60" stroke-width="2" />
			</g>
			<!-- кожух вокруг генератора -->
			<rect
				x="194"
				y="232"
				width="152"
				height="104"
				rx="4"
				fill="none"
				stroke="var(--color-ink)"
				stroke-width="2"
				stroke-dasharray="7 6"
			/>

			<g class="t" fill="var(--color-ink)">
				<text x="56" y="184" text-anchor="middle">{grid}</text>
				<text x="500" y="184" text-anchor="middle">{home}</text>
				<text x="270" y="366" text-anchor="middle">{gen}</text>
			</g>

			{#each [[176, 270], [176, 70], [362, 232], [304, 200]] as [x, y], i (i)}
				<g aria-hidden="true">
					<rect x={x - 13} y={y - 13} width="26" height="26" rx="2" fill="var(--color-ink)" />
					<text class="n" {x} y={y + 7} text-anchor="middle" fill="var(--color-tape)">{i + 1}</text>
				</g>
			{/each}
		</svg>

		<dl>
			{#each system.parts as part, i (part.title)}
				<div class="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-4 border-t border-line py-5 first:border-t-2 first:border-ink last:pb-0">
					<span class="key" aria-hidden="true">{i + 1}</span>
					<div>
						<dt class="title">{part.title}</dt>
						<dd class="mt-1.5 text-mid">{part.text}</dd>
					</div>
				</div>
			{/each}
		</dl>
	</div>
</section>

<style>
	svg {
		width: 100%;
		height: auto;
		max-width: 40rem;
	}
	.t {
		font-size: 17px;
		font-weight: 600;
	}
	.n {
		font-family: var(--font-display);
		font-size: 21px;
		font-weight: 700;
	}
	/* на телефоне схема сжимается почти вдвое: подписи крупнее, чтобы остались читаемыми */
	@media (max-width: 639px) {
		.t {
			font-size: 23px;
		}
	}
	.key {
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: 2px;
		background: var(--color-ink);
		color: var(--color-tape);
		font-family: var(--font-display);
		font-size: 1.875rem;
		line-height: 1;
		font-weight: 700;
	}
</style>
