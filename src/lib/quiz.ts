import type { KitId } from './content.js';

export type QuizKey = 'heat' | 'area' | 'phase';
export type Answers = Record<QuizKey, string | null>;

export type QuizOption = { value: string; title: string; text: string; short: string };
export type QuizStep = { key: QuizKey; chip: string; question: string; hint: string; options: QuizOption[] };

export const quiz = {
	title: 'Подбор комплекта за три вопроса',
	lede: 'Ответьте про отопление, площадь и ввод. Назовём комплект и цену для ориентира. Точную мощность инженер проверит на осмотре токовыми клещами.',
	steps: [
		{
			key: 'heat',
			chip: 'Отопление',
			question: 'Чем отапливается дом?',
			hint: 'От отопления зависит, сколько мощности нужно в резерве.',
			options: [
				{
					value: 'gas',
					title: 'Газ или дизельный котёл',
					text: 'Генератор питает автоматику котла, насосы и свет.',
					short: 'газ или дизель'
				},
				{
					value: 'electric',
					title: 'Электрокотёл',
					text: 'Отопление тоже ляжет на генератор, нужен запас мощности.',
					short: 'электрокотёл'
				},
				{
					value: 'other',
					title: 'Дрова, пеллеты или не знаю',
					text: 'На выбор влияет мало, уточним на осмотре.',
					short: 'дрова или не знаю'
				}
			]
		},
		{
			key: 'area',
			chip: 'Площадь',
			question: 'Какая площадь дома?',
			hint: 'Примерно. По площади прикидываем, сколько приборов работает одновременно.',
			options: [
				{
					value: 's',
					title: 'До 150 м²',
					text: 'Свет, котёл, насос. Техника включается по очереди.',
					short: 'до 150 м²'
				},
				{
					value: 'm',
					title: '150–200 м²',
					text: 'Скважина, бойлер и кухня работают одновременно.',
					short: '150–200 м²'
				},
				{
					value: 'l',
					title: 'Больше 200 м²',
					text: 'Несколько санузлов, гараж или мастерская.',
					short: 'больше 200 м²'
				}
			]
		},
		{
			key: 'phase',
			chip: 'Ввод',
			question: 'Сколько фаз на вводе?',
			hint: 'Если не уверены, выберите «Не знаю». На комплект это почти не влияет.',
			options: [
				{
					value: 'one',
					title: 'Одна фаза, 220 В',
					text: 'Обычный ввод для дачи и небольшого дома.',
					short: 'одна фаза'
				},
				{
					value: 'three',
					title: 'Три фазы, 380 В',
					text: 'Ставим однофазный генератор, автоматика объединяет фазы.',
					short: 'три фазы'
				},
				{
					value: 'dunno',
					title: 'Не знаю',
					text: 'Посмотрим в щите на осмотре.',
					short: 'фазы уточнить'
				}
			]
		}
	] satisfies QuizStep[],
	next: 'Далее',
	back: 'Назад',
	finish: 'Показать комплект',
	counter: (n: number) => `Вопрос ${n} из 3`,
	result: {
		badge: 'По вашим ответам',
		base: 'Это ориентир.',
		confirm: 'Точную мощность подтвердит осмотр с токовыми клещами.',
		toForm: 'Вызвать инженера на осмотр',
		restart: 'Пройти заново',
		assure: 'Осмотр бесплатный и ни к чему не обязывает.',
		edit: 'Изменить ответ'
	},
	notes: {
		electricSmall:
			'С электрокотлом ставим реле ограничения: при работе от генератора на отопление остаётся 3–4 кВт.',
		electricLarge:
			'Дом с электроотоплением от 150 м² требует расчёта: при большой нагрузке может понадобиться генератор от 12 кВт.',
		threePhase: 'Три фазы не мешают: однофазный генератор питает все линии через автоматику.'
	}
};

export const emptyAnswers = (): Answers => ({ heat: null, area: null, phase: null });

/** Электроотопление поднимает комплект на ступень, остальное решает площадь. */
export function pickKit(a: Answers): { kit: KitId; notes: string[] } {
	const notes: string[] = [];
	let kit: KitId;
	if (a.heat === 'electric') {
		if (a.area === 's') {
			kit = 'k8';
			notes.push(quiz.notes.electricSmall);
		} else {
			kit = 'k10';
			notes.push(quiz.notes.electricLarge);
		}
	} else {
		kit = a.area === 's' ? 'k7' : a.area === 'm' ? 'k8' : 'k10';
	}
	if (a.phase === 'three') notes.push(quiz.notes.threePhase);
	return { kit, notes };
}

export function answerShort(key: QuizKey, value: string | null): string {
	const step = quiz.steps.find((s) => s.key === key);
	return step?.options.find((o) => o.value === value)?.short ?? 'не выбрано';
}

const STORE = 'reserve-quiz-v1';

export function saveQuiz(answers: Answers, step: number): void {
	try {
		localStorage.setItem(STORE, JSON.stringify({ a: answers, s: step }));
	} catch {
		/* хранилище недоступно: квиз работает без сохранения */
	}
}

export function loadQuiz(): { answers: Answers; step: number } | null {
	try {
		const raw = localStorage.getItem(STORE);
		if (!raw) return null;
		const data = JSON.parse(raw) as { a?: Partial<Answers>; s?: number };
		if (!data?.a) return null;
		const answers = emptyAnswers();
		for (const step of quiz.steps) {
			const v = data.a[step.key];
			if (typeof v === 'string' && step.options.some((o) => o.value === v)) answers[step.key] = v;
		}
		const complete = quiz.steps.every((s) => answers[s.key]);
		const firstEmpty = quiz.steps.findIndex((s) => !answers[s.key]);
		const wanted = Math.min(Math.max(0, Number(data.s) || 0), 3);
		// нельзя оказаться дальше первого неотвеченного вопроса
		const step = complete ? wanted : Math.min(wanted, firstEmpty);
		return { answers, step };
	} catch {
		return null;
	}
}

export function clearQuiz(): void {
	try {
		localStorage.removeItem(STORE);
	} catch {
		/* нечего чистить */
	}
}
