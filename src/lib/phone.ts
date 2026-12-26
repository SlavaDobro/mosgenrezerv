/**
 * Телефон в заявке: маска «+7 (900) 000-00-00» и проверка.
 * Храним национальную часть — до десяти цифр после +7. Принимаем любой
 * российский номер из 10 цифр: городской тоже годится для обратного звонка.
 */

export type PhoneStatus = 'empty' | 'short' | 'ok';

export const digitsOf = (v: string): string => v.replace(/\D/g, '');

/** Любой ввод (набор, вставка, автозаполнение) → национальная часть. */
export function toNational(raw: string): string {
	let d = digitsOf(raw);
	// автозаполнение поверх уже стоящего «+7» даёт двойной код: «+7 7 9…», «+7 8 9…»
	while (d.length > 11 && (d[0] === '7' || d[0] === '8') && (d[1] === '7' || d[1] === '8')) {
		d = d.slice(1);
	}
	if (d.length >= 11 && (d[0] === '7' || d[0] === '8')) d = d.slice(1);
	else if (d.length <= 10 && raw.trim().startsWith('+7')) d = d.slice(1);
	else if (d.length <= 10 && d.length > 0 && d[0] === '8' && !raw.includes('(')) d = d.slice(1);
	return d.slice(0, 10);
}

export function formatPhone(national: string): string {
	const n = national.slice(0, 10);
	if (!n) return '';
	let out = '+7 (' + n.slice(0, 3);
	if (n.length >= 3) out += ') ';
	if (n.length > 3) out += n.slice(3, 6);
	if (n.length > 6) out += '-' + n.slice(6, 8);
	if (n.length > 8) out += '-' + n.slice(8, 10);
	return out;
}

export function phoneStatus(national: string): PhoneStatus {
	if (national.length === 0) return 'empty';
	return national.length < 10 ? 'short' : 'ok';
}

export const toE164 = (national: string): string => '+7' + national;

/** Позиция курсора после того, как слева осталось столько же цифр номера. */
export function caretAfterDigits(formatted: string, count: number): number {
	if (count <= 0) return Math.min(formatted.length, 4);
	let seen = 0;
	// первая цифра строки — код страны «7», её не считаем
	for (let i = 2; i < formatted.length; i++) {
		if (/\d/.test(formatted[i])) {
			seen++;
			if (seen === count) return i + 1;
		}
	}
	return formatted.length;
}
