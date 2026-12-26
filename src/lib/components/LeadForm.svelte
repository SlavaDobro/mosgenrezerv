<script lang="ts">
	import { tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { lead } from '#lib/content.js';
	import { site } from '#lib/site.js';
	import { submitLead, type LeadFailure } from '#lib/lead.js';
	import {
		toNational,
		formatPhone,
		phoneStatus,
		toE164,
		digitsOf,
		caretAfterDigits,
		type PhoneStatus
	} from '#lib/phone.js';
	import { goal } from '#lib/attribution.js';
	import { ui } from '#lib/ui.svelte.js';
	import ContactLinks from './ContactLinks.svelte';
	import Icon from './Icon.svelte';

	let { variant, onsent }: { variant: 'page' | 'modal'; onsent?: () => void } = $props();

	const id = $props.id();
	const isPage = $derived(variant === 'page');

	let name = $state('');
	let phone = $state('');
	let address = $state('');
	let task = $state('');

	let status: 'idle' | 'sending' | 'sent' | 'failed' = $state('idle');
	let failure: LeadFailure | null = $state(null);
	let demo = $state(false);
	let sentName = $state('');

	/** Ошибка телефона показывается поздно, а снимается сразу, как номер стал верным. */
	let phoneError: Exclude<PhoneStatus, 'ok'> | null = $state(null);

	let phoneEl: HTMLInputElement | undefined = $state();
	let sentEl: HTMLElement | undefined = $state();

	const national = $derived(toNational(phone));

	function onPhoneInput(e: Event) {
		const el = e.currentTarget as HTMLInputElement;
		if ((e as InputEvent).isComposing) return;
		const caret = el.selectionStart ?? el.value.length;
		const atEnd = caret >= el.value.length;
		const before = digitsOf(el.value.slice(0, caret)).length;
		const hadPrefix = /^\s*(\+?7|8)/.test(el.value);
		const nat = toNational(el.value);
		const next = formatPhone(nat);
		phone = next;
		el.value = next;
		if (!atEnd) {
			// цифр слева от курсора столько же, минус код страны, если он был набран
			const pos = caretAfterDigits(next, Math.max(0, before - (hadPrefix ? 1 : 0)));
			el.setSelectionRange(pos, pos);
		}
		const st = phoneStatus(nat);
		if (phoneError && (st === 'ok' || st === 'empty')) phoneError = null;
	}

	function onPhoneBlur() {
		const st = phoneStatus(national);
		phoneError = st === 'short' ? 'short' : null;
	}

	async function submit(e?: SubmitEvent) {
		e?.preventDefault();
		if (status === 'sending') return;

		const st = phoneStatus(national);
		if (st !== 'ok') {
			phoneError = st;
			phoneEl?.focus();
			return;
		}
		phoneError = null;
		status = 'sending';
		failure = null;

		const result = await submitLead({
			form: variant,
			name: name.trim(),
			phone: toE164(national),
			address: address.trim(),
			task: task.trim(),
			interest: isPage ? ui.interest : ''
		});

		if (result.ok) {
			goal('lead', { form: variant });
			demo = result.demo;
			sentName = name.trim();
			status = 'sent';
			if (isPage) ui.interest = '';
			await tick();
			sentEl?.focus();
			onsent?.();
		} else {
			failure = result.reason;
			status = 'failed';
		}
	}
</script>

{#if status === 'sent'}
	<div bind:this={sentEl} tabindex="-1" class="sent" role="status">
		<h3 class="title flex items-start gap-3 text-[1.5rem]">
			<span class="mt-1 shrink-0 text-live-on-plate"><Icon name="check" size={24} stroke={2.5} /></span>
			{sentName ? lead.sent.titleNamed(sentName) : lead.sent.title}
		</h3>
		<p class="mt-3 text-on-plate-mid">{lead.sent.text}</p>
		<p class="mt-4 mb-3 text-on-plate-mid">{lead.sent.urgent}</p>
		<ContactLinks phone />
		{#if demo && site.draft}
			<p class="note mt-5 border-t border-plate-line pt-4 text-on-plate-soft">
				Черновик: приёмник заявок ещё не подключён, эта заявка никуда не отправлена.
			</p>
		{/if}
	</div>
{:else}
	<form novalidate onsubmit={submit} class="grid gap-4" aria-busy={status === 'sending'}>
		{#if isPage && ui.interest}
			<p class="interest">
				<span><span class="text-on-plate-soft">{lead.interestPrefix}:</span> {ui.interest}</span>
				<button
					type="button"
					class="interest-x"
					aria-label="Убрать запрос из заявки"
					onclick={() => (ui.interest = '')}><Icon name="close" size={18} /></button
				>
			</p>
		{/if}

		<label class="field">
			<span class="field-label">{lead.fields.name.label}</span>
			<input
				class="field-input"
				type="text"
				name="name"
				autocomplete="given-name"
				placeholder={lead.fields.name.placeholder}
				enterkeyhint="next"
				bind:value={name}
			/>
		</label>

		<div class="field">
			<label class="field-label" for="{id}-phone">{lead.fields.phone.label}</label>
			<input
				bind:this={phoneEl}
				id="{id}-phone"
				class="field-input tabular-nums"
				type="tel"
				name="phone"
				inputmode="tel"
				autocomplete="tel"
				autocorrect="off"
				spellcheck="false"
				required
				placeholder={lead.fields.phone.placeholder}
				enterkeyhint={isPage ? 'next' : 'send'}
				aria-invalid={phoneError ? 'true' : undefined}
				aria-describedby="{id}-phone-hint {id}-phone-error"
				value={phone}
				oninput={onPhoneInput}
				onblur={onPhoneBlur}
			/>
			<!-- ошибка встаёт на место подсказки: кнопка отправки не уезжает из-под пальца -->
			<p id="{id}-phone-hint" class="field-hint" hidden={!!phoneError}>{lead.fields.phone.hint}</p>
			<p id="{id}-phone-error" class="field-error" hidden={!phoneError}>
				{#if phoneError}{lead.phoneErrors[phoneError]}{/if}
			</p>
		</div>

		{#if isPage}
			<label class="field">
				<span class="field-label">{lead.fields.address.label}</span>
				<input
					class="field-input"
					type="text"
					name="address"
					autocomplete="address-level2"
					placeholder={lead.fields.address.placeholder}
					enterkeyhint="next"
					bind:value={address}
				/>
			</label>
			<label class="field">
				<span class="field-label">{lead.fields.task.label}</span>
				<textarea
					class="field-input"
					name="task"
					rows="3"
					placeholder={lead.fields.task.placeholder}
					bind:value={task}
				></textarea>
			</label>
		{/if}

		<button type="submit" class="btn btn-primary mt-1 w-full" disabled={status === 'sending'}>
			{status === 'sending' ? lead.sending : isPage ? lead.submit : lead.modal.submit}
		</button>

		<div role="status" aria-live="polite">
			{#if status === 'failed' && failure}
				<div class="failed">
					<p>{lead.failure[failure]}</p>
					<div class="mt-3 flex flex-wrap gap-2">
						<button type="button" class="btn btn-outline btn-sm" onclick={() => submit()}
							>{lead.retry}</button
						>
					</div>
					<div class="mt-2"><ContactLinks phone /></div>
				</div>
			{:else if isPage}
				<p class="note text-on-plate-mid">{lead.note}</p>
			{/if}
		</div>

		<p class="note text-on-plate-soft">
			Нажимая кнопку, вы соглашаетесь с
			<a href={resolve('/policy')} class="text-on-plate-mid underline"
				>политикой обработки персональных данных</a
			>.
		</p>
	</form>
{/if}

<style>
	textarea {
		resize: vertical;
		min-height: 5.5rem;
	}
	.interest {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.6rem 0.4rem 0.6rem 0.85rem;
		border: 1px solid var(--color-signal);
		border-radius: var(--radius-ctl);
		background: color-mix(in oklab, var(--color-signal) 12%, var(--color-plate));
		font-size: var(--text-note);
		line-height: 1.45;
		overflow-wrap: anywhere;
	}
	.interest-x {
		display: grid;
		place-items: center;
		flex: none;
		width: 2.75rem;
		height: 2.75rem;
		margin: -0.5rem 0;
		color: var(--color-on-plate-mid);
		border-radius: var(--radius-ctl);
		cursor: pointer;
	}
	.sent {
		padding: 1.5rem;
		border: 1px solid var(--color-live-on-plate);
		border-radius: var(--radius-panel);
		background: color-mix(in oklab, var(--color-live) 22%, var(--color-plate));
	}
	.sent:focus {
		outline: none;
	}
	.failed {
		padding: 1rem;
		border: 1px solid var(--color-danger-on-plate);
		border-radius: var(--radius-ctl);
		color: var(--color-on-plate);
		font-size: var(--text-note);
	}
	@media (prefers-reduced-motion: no-preference) {
		.sent {
			animation: sent-in 300ms var(--ease-out-soft) both;
		}
		@keyframes sent-in {
			from {
				opacity: 0;
				translate: 0 12px;
			}
		}
	}
	@media (hover: hover) and (pointer: fine) {
		.interest-x:hover {
			color: var(--color-on-plate);
		}
	}
</style>
