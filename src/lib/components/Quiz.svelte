<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { kits, kitLabel } from '#lib/content.js';
	import {
		quiz,
		pickKit,
		answerShort,
		emptyAnswers,
		saveQuiz,
		loadQuiz,
		clearQuiz,
		type Answers,
		type QuizKey
	} from '#lib/quiz.js';
	import { goal } from '#lib/attribution.js';
	import { goToForm, ui } from '#lib/ui.svelte.js';
	import Icon from './Icon.svelte';

	const total = quiz.steps.length;

	let answers: Answers = $state(emptyAnswers());
	/** 0..2 — вопросы, 3 — результат */
	let step = $state(0);
	let live = $state('');
	let started = false;
	let card: HTMLElement | undefined = $state();

	const current = $derived(quiz.steps[Math.min(step, total - 1)]);
	const done = $derived(step >= total);
	const result = $derived(done ? pickKit(answers) : null);
	const kit = $derived(result ? kits.items.find((k) => k.id === result.kit)! : null);

	onMount(() => {
		const saved = loadQuiz();
		if (saved) {
			answers = saved.answers;
			step = saved.step;
			if (saved.step >= total) ui.pickedKit = pickKit(saved.answers).kit;
		}
	});

	function persist() {
		saveQuiz($state.snapshot(answers), step);
	}

	function choose(key: QuizKey, value: string) {
		answers[key] = value;
		if (!started) {
			started = true;
			goal('quiz_start', { q: key });
		}
		persist();
	}

	// стрелки переключают вариант, как в обычной группе переключателей
	function onKey(e: KeyboardEvent, key: QuizKey, index: number) {
		const dir =
			e.key === 'ArrowRight' || e.key === 'ArrowDown'
				? 1
				: e.key === 'ArrowLeft' || e.key === 'ArrowUp'
					? -1
					: 0;
		if (!dir) return;
		e.preventDefault();
		const opts = current.options;
		const next = opts[(index + dir + opts.length) % opts.length];
		choose(key, next.value);
		const group = (e.currentTarget as HTMLElement).parentElement;
		group?.querySelector<HTMLElement>(`[data-value="${next.value}"]`)?.focus();
	}

	async function go(to: number) {
		step = to;
		persist();
		if (to >= total) {
			const res = pickKit(answers);
			const k = kits.items.find((x) => x.id === res.kit)!;
			ui.pickedKit = res.kit;
			live = `Подобран комплект: ${kitLabel(k)}.`;
			goal('quiz_complete', { kit: res.kit });
		} else {
			live = `${quiz.counter(to + 1)}. ${quiz.steps[to].question}`;
		}
		await tick();
		// фокус на заголовок шага: клавиатура и скринридер остаются в квизе
		card?.querySelector<HTMLElement>('[data-step-title]')?.focus({ preventScroll: true });
	}

	function restart() {
		answers = emptyAnswers();
		ui.pickedKit = '';
		clearQuiz();
		go(0);
	}

	function toForm() {
		if (!kit) return;
		const parts = quiz.steps.map((s) => answerShort(s.key, answers[s.key])).join(', ');
		goToForm(`Подбор: ${kitLabel(kit)}. Ответы: ${parts}`);
	}
</script>

<section id="podbor" class="section on-plate bg-plate text-on-plate" aria-labelledby="quiz-title">
	<div class="wrap">
		<h2 id="quiz-title" class="headline">{quiz.title}</h2>
		<p class="lede">{quiz.lede}</p>

		<div
			bind:this={card}
			class="mt-9 rounded-panel border border-plate-line bg-plate-raised p-5 sm:p-8 lg:p-10"
		>
			<div class="flex gap-1.5" aria-hidden="true">
				{#each quiz.steps as s, i (s.key)}
					<i class={['progress', { 'is-done': done || i <= step }]}></i>
				{/each}
			</div>

			{#if !done}
				{#key step}
					<div class="step mt-7">
						<h3 data-step-title tabindex="-1" id="quiz-q" class="title text-[1.5rem]">
							{current.question}
						</h3>
						<p id="quiz-hint" class="note mt-2 text-on-plate-mid">{current.hint}</p>

						<div
							role="radiogroup"
							aria-labelledby="quiz-q"
							aria-describedby="quiz-hint"
							class="mt-6 grid gap-3 md:grid-cols-3"
						>
							{#each current.options as opt, i (opt.value)}
								{const checked = $derived(answers[current.key] === opt.value)}
								<button
									type="button"
									role="radio"
									aria-checked={checked}
									data-value={opt.value}
									tabindex={checked || (!answers[current.key] && i === 0) ? 0 : -1}
									class="option"
									onclick={() => choose(current.key, opt.value)}
									onkeydown={(e) => onKey(e, current.key, i)}
								>
									<span class="mark" aria-hidden="true"><Icon name="check" size={14} stroke={3} /></span>
									<span class="flex flex-col gap-1">
										<span class="font-semibold">{opt.title}</span>
										<span class="note text-on-plate-mid">{opt.text}</span>
									</span>
								</button>
							{/each}
						</div>
					</div>
				{/key}

				<div class="mt-7 flex flex-wrap items-center justify-between gap-3">
					<button
						type="button"
						class="btn btn-outline btn-sm"
						disabled={step === 0}
						onclick={() => go(step - 1)}
					>
						<Icon name="back" size={18} />{quiz.back}
					</button>
					<span class="note order-last w-full text-on-plate-mid tabular-nums sm:order-none sm:w-auto"
						>{quiz.counter(step + 1)}</span
					>
					<!-- кнопка не блокируется: без ответа объясняем, что нужно выбрать -->
					<button
						type="button"
						class="btn btn-primary btn-sm"
						aria-disabled={!answers[current.key]}
						onclick={() => {
							if (answers[current.key]) go(step + 1);
							else live = 'Выберите один из вариантов, чтобы продолжить.';
						}}
					>
						{step === total - 1 ? quiz.finish : quiz.next}
					</button>
				</div>
			{:else if kit && result}
				<div class="step mt-7 grid gap-x-12 gap-y-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
					<div>
						<p class="note font-semibold text-signal">{quiz.result.badge}</p>
						<h3 data-step-title tabindex="-1" class="mt-2 text-[1.75rem] leading-[1.15] font-semibold">
							Комплект: {kit.power.charAt(0).toLowerCase() + kit.power.slice(1)}
						</h3>
						<p class="mt-3 text-figure font-semibold tabular-nums">
							{kit.price}
							<span class="note font-normal text-on-plate-mid">{kits.priceNote}</span>
						</p>
						<p class="note mt-4 max-w-[54ch] text-on-plate-mid">
							{quiz.result.base}
							{#each result.notes as n (n)}{n}{' '}{/each}
							<span class="text-on-plate">{quiz.result.confirm}</span>
						</p>
					</div>

					<div>
						<div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
							<button type="button" class="btn btn-primary" onclick={toForm}
								>{quiz.result.toForm}</button
							>
							<button type="button" class="btn btn-outline" onclick={restart}
								>{quiz.result.restart}</button
							>
						</div>
						<p class="note mt-4 text-on-plate-mid">{quiz.result.assure}</p>

						<!-- ответы видны и правятся по одному, без прохода заново -->
						<ul class="mt-5 flex flex-wrap gap-2">
							{#each quiz.steps as s, i (s.key)}
								<li>
									<button
										type="button"
										class="chip"
										aria-label="{quiz.result.edit}: {s.chip.toLowerCase()}, {answerShort(
											s.key,
											answers[s.key]
										)}"
										onclick={() => go(i)}
									>
										<span class="text-on-plate-soft">{s.chip}:</span>
										{answerShort(s.key, answers[s.key])}
									</button>
								</li>
							{/each}
						</ul>
					</div>
				</div>
			{/if}

			<p class="sr-only-live" role="status" aria-live="polite">{live}</p>
		</div>
	</div>
</section>

<style>
	.progress {
		flex: 1;
		height: 4px;
		border-radius: 2px;
		background: var(--color-plate-line);
		transition: background-color 250ms ease-out;
	}
	.progress.is-done {
		background: var(--color-signal);
	}

	@media (prefers-reduced-motion: no-preference) {
		.step {
			animation: step-in 250ms var(--ease-out-soft) both;
		}
		@keyframes step-in {
			from {
				opacity: 0;
				translate: 0 8px;
			}
		}
	}
	[data-step-title]:focus {
		outline: none;
	}

	/* выбор виден по трём признакам: рамка, фон и галочка */
	.option {
		display: flex;
		align-items: flex-start;
		gap: 0.75rem;
		min-height: 100%;
		padding: 1rem 1.1rem;
		border: 1px solid var(--color-plate-ctrl);
		border-radius: var(--radius-ctl);
		background: var(--color-plate);
		color: var(--color-on-plate);
		text-align: start;
		cursor: pointer;
		transition:
			border-color 150ms ease-out,
			background-color 150ms ease-out,
			scale 150ms ease-out;
	}
	.option:active {
		scale: 0.98;
	}
	.mark {
		display: grid;
		place-items: center;
		flex: none;
		width: 1.375rem;
		height: 1.375rem;
		margin-top: 0.1rem;
		border: 1px solid var(--color-plate-ctrl);
		border-radius: 50%;
		color: transparent;
		transition:
			background-color 150ms ease-out,
			border-color 150ms ease-out;
	}
	.option[aria-checked='true'] {
		border-color: var(--color-signal);
		background: color-mix(in oklab, var(--color-signal) 12%, var(--color-plate));
		box-shadow: 0 0 0 1px var(--color-signal);
	}
	.option[aria-checked='true'] .mark {
		border-color: var(--color-signal);
		background: var(--color-signal);
		color: var(--color-ink);
	}

	.btn[aria-disabled='true'] {
		opacity: 0.55;
	}

	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		min-height: 2.75rem;
		padding: 0.4rem 0.85rem;
		border: 1px solid var(--color-plate-ctrl);
		border-radius: var(--radius-ctl);
		font-size: var(--text-note);
		color: var(--color-on-plate);
		cursor: pointer;
		transition: border-color 150ms ease-out;
	}

	@media (hover: hover) and (pointer: fine) {
		.option:hover,
		.chip:hover {
			border-color: var(--color-signal);
		}
	}
</style>
