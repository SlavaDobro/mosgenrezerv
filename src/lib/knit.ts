/**
 * Вязаный узор: из одной петли собраны полосы между блоками, цифры, домики комплектов
 * и шарф со схемой отключения. Узор задаётся строками, один знак — одна петля.
 */

/** Ширина петли — 1, высота ряда — 0.8 от ширины. */
export const ROW = 0.8;

/** Петля рисуется на сетке 40 × 32: целые числа держат разметку страницы короткой. */
export const UNIT = 40;

type P = readonly [number, number];
/** Левая доля петли: начало и три кривые, координаты в долях клетки. */
const LEG: readonly P[] = [
	[0.5, 1.12],
	[0.24, 1], [0.03, 0.66], [0.04, 0.12],
	[0.05, -0.2], [0.34, -0.18], [0.42, 0.14],
	[0.49, 0.42], [0.5, 0.8], [0.5, 1.12]
];

/** Одна и та же строка для каждой петли: смещения считаются от её начала, поэтому страница хорошо сжимается. */
const SHAPE = [(v: number) => v, (v: number) => 1 - v]
	.map((mirror) => {
		const pts = LEG.map(([x, y]) => [Math.round(mirror(x) * UNIT), Math.round(y * UNIT * ROW)]);
		let d = '';
		for (let k = 1; k < pts.length; k += 3) {
			const [ox, oy] = pts[k - 1];
			d += 'c' + pts.slice(k, k + 3).map(([x, y]) => `${x - ox} ${y - oy}`).join(' ');
		}
		return d + 'z';
	})
	.join('');

/** Петли, сгруппированные по знаку: один путь на цвет. Пробел — пусто. */
export function stitches(rows: string[]): { key: string; d: string }[] {
	const [sx, sy] = [LEG[0][0] * UNIT, Math.round(LEG[0][1] * UNIT * ROW)];
	const paths = new Map<string, string>();
	rows.forEach((row, r) => {
		[...row].forEach((ch, c) => {
			if (ch === ' ') return;
			paths.set(ch, `${paths.get(ch) ?? ''}M${c * UNIT + sx} ${r * UNIT * ROW + sy}${SHAPE}`);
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
