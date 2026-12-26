<script lang="ts">
	import { lead } from '#lib/content.js';
	import { ui } from '#lib/ui.svelte.js';
	import Icon from './Icon.svelte';
	import LeadForm from './LeadForm.svelte';

	let dialog: HTMLDialogElement | undefined = $state();
	/** Форма пересоздаётся при каждом открытии, чтобы не показывать прошлую отправку. */
	let run = $state(0);
	let closeTimer: ReturnType<typeof setTimeout> | undefined;

	$effect(() => {
		if (!dialog) return;
		if (ui.modalOpen && !dialog.open) {
			run += 1;
			dialog.showModal();
		} else if (!ui.modalOpen && dialog.open) {
			dialog.close();
		}
	});

	function onClose() {
		clearTimeout(closeTimer);
		ui.modalOpen = false;
	}
</script>

<!-- родной <dialog>: сам держит фокус внутри, закрывается по Esc и возвращает фокус на кнопку -->
<dialog
	bind:this={dialog}
	class="on-plate"
	aria-labelledby="call-title"
	onclose={onClose}
	onclick={(e) => e.target === dialog && dialog?.close()}
>
	<div class="card">
		<button type="button" class="x" aria-label="Закрыть окно" onclick={() => dialog?.close()}>
			<Icon name="close" size={22} />
		</button>
		<h2 id="call-title" class="title pr-10 text-[1.5rem]">{lead.modal.title}</h2>
		<p class="note mt-2 mb-6 text-on-plate-mid">{lead.modal.intro}</p>
		{#key run}
			<LeadForm
				variant="modal"
				onsent={() => (closeTimer = setTimeout(() => dialog?.close(), 6000))}
			/>
		{/key}
	</div>
</dialog>

<style>
	dialog {
		width: min(100% - 2rem, 27.5rem);
		max-height: calc(100dvh - 2rem);
		margin: auto;
		padding: 0;
		border: 1px solid var(--color-plate-line);
		border-radius: var(--radius-panel);
		background: var(--color-plate);
		color: var(--color-on-plate);
		overflow-y: auto;
		overscroll-behavior: contain;
	}
	dialog::backdrop {
		background: oklch(0.2 0.01 250 / 0.6);
	}
	.card {
		position: relative;
		padding: clamp(1.5rem, 5vw, 2.25rem);
	}
	.x {
		position: absolute;
		top: 0.5rem;
		right: 0.5rem;
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: var(--radius-ctl);
		color: var(--color-on-plate-mid);
		cursor: pointer;
	}
	@media (hover: hover) and (pointer: fine) {
		.x:hover {
			color: var(--color-on-plate);
			background: var(--color-plate-raised);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		dialog[open] {
			animation: dialog-in 300ms var(--ease-out-soft) both;
		}
		dialog[open]::backdrop {
			animation: fade-in 300ms ease-out both;
		}
		@keyframes dialog-in {
			from {
				opacity: 0;
				scale: 0.98;
				translate: 0 8px;
			}
		}
		@keyframes fade-in {
			from {
				opacity: 0;
			}
		}
	}
</style>
