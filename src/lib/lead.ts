import { attributionFlat } from './attribution.js';

export type LeadPayload = {
	form: 'page' | 'modal';
	name: string;
	phone: string;
	address: string;
	task: string;
	interest: string;
};

export type LeadFailure = 'offline' | 'server' | 'network';
export type LeadResult = { ok: true; demo: boolean } | { ok: false; reason: LeadFailure };

/**
 * Куда уходит заявка, решает заказчик (почта, Telegram, CRM).
 * Адрес приёмника задаётся переменной PUBLIC_LEAD_ENDPOINT при сборке:
 * сайт шлёт туда POST с JSON. Пока адреса нет, форма работает в демо-режиме:
 * проходит все состояния, но никуда ничего не отправляет.
 */
const ENDPOINT: string = import.meta.env.PUBLIC_LEAD_ENDPOINT ?? '';

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export async function submitLead(payload: LeadPayload): Promise<LeadResult> {
	if (typeof navigator !== 'undefined' && navigator.onLine === false) {
		return { ok: false, reason: 'offline' };
	}

	if (!ENDPOINT) {
		await wait(700);
		// проверка состояний ошибки в разработке: ?lead=server | network | offline
		if (import.meta.env.DEV) {
			const forced = new URLSearchParams(location.search).get('lead');
			if (forced === 'server' || forced === 'network' || forced === 'offline') {
				return { ok: false, reason: forced };
			}
		}
		return { ok: true, demo: true };
	}

	try {
		const res = await fetch(ENDPOINT, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ ...payload, attr: attributionFlat() })
		});
		if (res.ok) return { ok: true, demo: false };
		return { ok: false, reason: 'server' };
	} catch {
		return { ok: false, reason: 'network' };
	}
}
