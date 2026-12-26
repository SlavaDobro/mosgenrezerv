/** Общее состояние страницы: окно «Заказать звонок» и запрос, с которым человек идёт в форму. */
export const ui = $state({
	modalOpen: false,
	/** Что человек выбрал до формы: комплект, результат подбора или задачу. */
	interest: '',
	/** Комплект, который подсветить в блоке комплектов после подбора. */
	pickedKit: '' as string
});

export function openModal(): void {
	ui.modalOpen = true;
}

/** Запомнить запрос и перейти к форме заявки. */
export function goToForm(interest?: string): void {
	if (interest) ui.interest = interest;
	const section = document.getElementById('zayavka');
	if (!section) return;
	const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
	section.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
	const field = section.querySelector<HTMLInputElement>('input[name="name"]');
	// фокус без прокрутки: иначе он перебивает плавный переход
	setTimeout(() => field?.focus({ preventScroll: true }), reduce ? 0 : 600);
}
