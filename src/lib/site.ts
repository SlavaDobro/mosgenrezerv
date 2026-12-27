/**
 * Бренд, контакты и реквизиты.
 *
 * ВСЁ в этом файле временное, пока draft = true: названия, телефоны,
 * мессенджеры, реквизиты и домен нужно получить от заказчика (список в SPEC.md).
 * Пока draft включён, сайт закрыт от индексации и показывает плашку «Черновик».
 */
export const site = {
	draft: true,

	brand: 'Автоплюс Резерв',
	descriptor: 'резервное питание дома',
	url: 'https://example.ru',

	region: 'Москва и Московская область',
	regionShort: 'Москва и область',
	hours: 'ежедневно с 9:00 до 21:00',
	hoursShort: '9:00–21:00',

	phone: { display: '+7 (000) 000-00-00', href: 'tel:+70000000000' },
	email: 'info@example.ru',

	/** Пустая строка скрывает кнопку мессенджера. */
	messengers: {
		whatsapp: 'https://wa.me/70000000000',
		telegram: 'https://t.me/example',
		max: 'https://max.ru/example'
	},

	legal: {
		name: 'ООО «Название компании»',
		inn: '0000000000',
		ogrn: '0000000000000',
		address: 'юридический адрес компании',
		policyDate: '26 декабря 2026 года'
	}
} as const;

/**
 * Сайт закрыт от поисковиков: пока он черновик или если сборка сделана
 * с PUBLIC_NOINDEX=1 (так собирается демо на GitHub Pages).
 */
export const hidden: boolean = site.draft || import.meta.env.PUBLIC_NOINDEX === '1';

export type MessengerKey = keyof typeof site.messengers;

export const messengerLabels: Record<MessengerKey, string> = {
	whatsapp: 'WhatsApp',
	telegram: 'Telegram',
	max: 'MAX'
};

export const nav = [
	{ href: '#podbor', label: 'Подбор' },
	{ href: '#komplekty', label: 'Комплекты' },
	{ href: '#ceny', label: 'Цены' },
	{ href: '#etapy', label: 'Этапы' },
	{ href: '#servis', label: 'Сервис' },
	{ href: '#voprosy', label: 'Вопросы' }
] as const;
