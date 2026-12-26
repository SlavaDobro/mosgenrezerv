/**
 * Откуда пришёл посетитель: UTM-метки первого и последнего визита.
 * Уходит вместе с заявкой и коротким кодом в первом сообщении WhatsApp,
 * чтобы переписку можно было связать с рекламой. Работает и без счётчиков.
 */
const FIELDS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid'];
const K_FIRST = 'reserve-attr-first';
const K_LAST = 'reserve-attr-last';
const K_CODE = 'reserve-attr-code';

type Attr = Record<string, string>;

const read = (k: string): Attr | null => {
	try {
		return JSON.parse(localStorage.getItem(k) ?? 'null');
	} catch {
		return null;
	}
};
const write = (k: string, v: Attr): void => {
	try {
		localStorage.setItem(k, JSON.stringify(v));
	} catch {
		/* хранилище недоступно */
	}
};

function fromUrl(): Attr | null {
	const q = new URLSearchParams(location.search);
	let got: Attr | null = null;
	for (const f of FIELDS) {
		const v = q.get(f);
		if (v) (got ??= {})[f] = v.slice(0, 120);
	}
	return got;
}

function fromReferrer(): Attr {
	if (!document.referrer) return { utm_source: 'direct', utm_medium: 'none' };
	try {
		const host = new URL(document.referrer).hostname.replace(/^www\./, '');
		if (host === location.hostname) return {};
		const search = /(^|\.)(yandex|ya|google|mail|bing|duckduckgo|rambler)\./.test(host);
		return { utm_source: host, utm_medium: search ? 'organic' : 'referral' };
	} catch {
		return {};
	}
}

function visitorCode(): string {
	let code: string | null = null;
	try {
		code = localStorage.getItem(K_CODE);
	} catch {
		/* без хранилища код живёт одну загрузку */
	}
	if (!code) {
		code = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X');
		try {
			localStorage.setItem(K_CODE, code);
		} catch {
			/* см. выше */
		}
	}
	return code;
}

let cached: { code: string; first: Attr; last: Attr } | null = null;

export function attribution(): { code: string; first: Attr; last: Attr } {
	if (cached) return cached;
	const fresh = fromUrl();
	const last = fresh ?? read(K_LAST) ?? fromReferrer();
	if (fresh) write(K_LAST, fresh);
	let first = read(K_FIRST);
	if (!first) {
		first = last;
		write(K_FIRST, first);
	}
	cached = { code: visitorCode(), first, last };
	return cached;
}

/** Плоский набор для заявки и целей аналитики. */
export function attributionFlat(): Attr {
	const { code, first, last } = attribution();
	const out: Attr = { code, page: location.pathname, ...last };
	if (first.utm_source && first.utm_source !== last.utm_source) {
		out.first_source = first.utm_source;
		if (first.utm_campaign) out.first_campaign = first.utm_campaign;
	}
	return out;
}

/** Метка для первого сообщения в мессенджере: «#A1B2 yandex/brand». */
export function attributionTag(): string {
	const { code, last } = attribution();
	const src = last.utm_source ?? 'site';
	const camp = last.utm_campaign ?? last.utm_medium ?? '';
	const label = (camp ? `${src}/${camp}` : src).replace(/[^\w\-/.]/g, '').slice(0, 48);
	return `#${code} ${label}`;
}

/**
 * Цель в Яндекс Метрике. Счётчик подключается, когда заказчик даст его номер
 * (PUBLIC_YM_ID); до этого вызов ничего не делает.
 */
export function goal(name: string, params: Record<string, string> = {}): void {
	const w = window as unknown as { ym?: (...a: unknown[]) => void; __ymId?: number };
	if (typeof w.ym === 'function' && w.__ymId) {
		w.ym(w.__ymId, 'reachGoal', name, { ...attributionFlat(), ...params });
	}
}
