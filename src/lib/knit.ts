/**
 * Вязаный узор: из одной петли собраны полосы между блоками, цифры, домики комплектов
 * и шарф со схемой отключения. Узор задаётся строками, один знак — одна петля.
 */

/** Ширина петли — 1, высота ряда — 0.8 от ширины. */
export const ROW = 0.8;

const n = (v: number) => +v.toFixed(2);

/** Контур одной петли (две доли галочкой) в клетке с левым верхним углом x, y. */
function stitch(x: number, y: number, s: number): string {
	const h = s * ROW;
	const p = (px: number, py: number) => `${n(x + px * s)} ${n(y + py * h)}`;
	const leg = (m: (v: number) => number) =>
		`M${p(m(0.5), 1.12)}C${p(m(0.24), 1)} ${p(m(0.03), 0.66)} ${p(m(0.04), 0.12)}C${p(m(0.05), -0.2)} ${p(m(0.34), -0.18)} ${p(m(0.42), 0.14)}C${p(m(0.49), 0.42)} ${p(m(0.5), 0.8)} ${p(m(0.5), 1.12)}Z`;
	return leg((v) => v) + leg((v) => 1 - v);
}

/** Петли, сгруппированные по знаку: один путь на цвет. Пробел — пусто. */
export function stitches(rows: string[], size: number): { key: string; d: string }[] {
	const paths = new Map<string, string>();
	rows.forEach((row, r) => {
		[...row].forEach((ch, c) => {
			if (ch === ' ') return;
			paths.set(ch, (paths.get(ch) ?? '') + stitch(c * size, r * size * ROW, size));
		});
	});
	return [...paths].map(([key, d]) => ({ key, d }));
}

/* ---------- полосы между блоками: a — цвет сверху, b — цвет снизу, c — третья нить ---------- */
export const edges = {
	peaks: [
		'aaaaaaaa',
		'aaacaaaa',
		'aaaaaaaa',
		'aaabaaab',
		'aabbbaaa',
		'abbbbbab',
		'bbbbbbbb',
		'bbbcbbbb',
		'bbbbbbbb'
	],
	diamonds: [
		'aaaaaaaa',
		'cacacaca',
		'aaaaaaaa',
		'aaabaaaa',
		'aabbbaaa',
		'abbcbbab',
		'bbcccbbb',
		'bbbcbbbb',
		'bbbbbbbb',
		'bcbcbcbc',
		'bbbbbbbb'
	],
	lice: ['aaaaaaaa', 'abaaabaa', 'aaaaaaaa', 'aaabaaab', 'babababa', 'abababab', 'bbabbbab', 'bbbbbbbb', 'babbbabb', 'bbbbbbbb'],
	steps: ['aaaaaaaa', 'aabbaaaa', 'aabbaacc', 'bbbbbbaa', 'bbbbbbaa', 'bbbbbbbb', 'bbccbbbb', 'bbbbbbbb']
} as const;

/* ---------- цифры ---------- */
const DIGITS: Record<string, string[]> = {
	'1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
	'2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
	'3': ['.###.', '#...#', '....#', '..##.', '....#', '#...#', '.###.'],
	'4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.']
};

/** Вязаный лоскут с цифрой: a — фон, b — цифра. */
export function digit(d: string): string[] {
	const pad = 'aaaaaaaaa';
	return [pad, pad, ...DIGITS[d].map((r) => `aa${r.replaceAll('.', 'a').replaceAll('#', 'b')}aa`), pad, pad];
}

/* ---------- домики комплектов: r крыша, w стена, y окно, d дверь, o узор, p помпон, g ворота ---------- */
export const houses: Record<'k7' | 'k8' | 'k10', string[]> = {
	k7: [
		'       pp  ',
		'    rrrww  ',
		'   rrrrrw  ',
		'  rrrrrrr  ',
		' rrrrrrrrr ',
		'rrrrrrrrrrr',
		' wwwwwwwww ',
		' wyywwwddw ',
		' wyywwwddw ',
		' wwwwwwddw '
	],
	k8: [
		'         pp  ',
		'     rrr ww  ',
		'    rrrrrww  ',
		'   rrrrrrrw  ',
		'  rrrrrrrrr  ',
		' rrrrrrrrrrr ',
		'rrrrrrrrrrrrr',
		' wwwwwwwwwww ',
		' wyywwwwwyyw ',
		' wyywwwwwyyw ',
		' wwwwwwwwwww ',
		' owowowowowo ',
		' wwwwwwwwwww ',
		' wyywddwwyyw ',
		' wyywddwwyyw ',
		' wwwwddwwwww '
	],
	k10: [
		'           pp         ',
		'      rrr  ww         ',
		'     rrrrr ww         ',
		'    rrrrrrrww         ',
		'   rrrrrrrrrw         ',
		'  rrrrrrrrrrr         ',
		' rrrrrrrrrrrrr        ',
		'rrrrrrrrrrrrrrr       ',
		' wwwwwwwwwwwww        ',
		' wyywwyyywwyyw        ',
		' wyywwyyywwyyw        ',
		' wwwwwwwwwwwww        ',
		' owowowowowowo        ',
		' wwwwwwwwwwwwwrrrrrr  ',
		' wyywwwwwwwyywrrrrrrr ',
		' wyywwdddwwyywwwwwwww ',
		' wwwwwdddwwwwwwggggww ',
		' wyywwdddwwyywwggggww ',
		' wyywwdddwwyywwggggww '
	]
};
