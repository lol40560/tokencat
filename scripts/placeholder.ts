// Development alignment sheet only. Each cell shares the same paw baseline.
import { PNG } from "pngjs";
import { writeFileSync } from "node:fs";
const png = new PNG({ width: 32 * 52, height: 32 });
const colors: Record<string, string> = {
	k: "30372b",
	w: "fffcec",
	s: "dcdcc8",
	p: "efaa93",
	g: "d6b963",
	b: "9dbfcc",
	v: "77915c",
};
for (let cell = 0; cell < 52; cell++) {
	const state = Math.floor(cell / 4),
		f = cell % 4;
	function box(x: number, y: number, w: number, h: number, c: string) {
		for (let j = y; j < y + h; j++)
			for (let i = x; i < x + w; i++) {
				const idx = (j * png.width + cell * 32 + i) * 4;
				png.data.writeUInt32BE(Number.parseInt(`${colors[c]}ff`, 16), idx);
			}
	}
	const walk = state === 2,
		sleep = state === 5;
	const dy =
		(state === 8 && f % 2 ? -4 : 0) + (f === 2 ? 1 : 0) + (sleep ? 5 : 0);
	const rows = [
		"...kk...........kk...",
		"...kwk.........kwk...",
		"...kwwk.......kwwk...",
		"...kwpwkkkkkkkwpwk...",
		"..kwwpwwwwwwwwwpwwk..",
		"..kwwwwwwwwwwwwwwwk..",
		".kwwwwwwwwwwwwwwwwwk.",
		".kwwwwwwwwwwwwwwwwwk.",
		"kwwwwwwwwwwwwwwwwwwwk",
		"kwwwwwwwwwwwwwwwwwwwk",
		"kwwwwwwwwwwwwwwwwwwwk",
		".kwwwwwwwwwwwwwwwwwk.",
		"..ksswwwwwwwwwwwssk..",
		"...kkssssssssssskk...",
		".....kkkkkkkkkkk.....",
	];
	const y = 7 + dy;
	box(7, 17, 16, 11, "k");
	box(8, 18, 14, 9, "w");
	box(6, 26, 9, 4, "k");
	box(16, 26, 8, 4, "k");
	for (const x of [7, 17])
		box(x, 26 - (walk && f % 2 === Number(x === 7) ? 1 : 0), 6, 3, "w");
	box(23, 24, 5, 4, "k");
	box(26, 20 + (f % 2), 4, 7 - (f % 2), "k");
	box(23, 25, 5, 2, "s");
	box(27, 21 + (f % 2), 2, 5 - (f % 2), "w");
	rows.forEach((r, j) => {
		[...r].forEach((c, i) => {
			if (c !== ".") box(i + 5, j + y, 1, 1, c);
		});
	});
	for (const x of [10, 19]) {
		const closed = sleep || (state === 1 && f > 0 && f < 3) || state === 8;
		box(x, y + 8, closed ? 3 : 2, closed ? 1 : 3, "k");
		if (!closed) box(x, y + 8, 1, 1, "w");
		box(x + (x === 10 ? -2 : 1), y + 10, 3, 1, "p");
	}
	box(15, y + 9, 1, 1, "k");
	box(14, y + 10, 1, 1, "k");
	box(16, y + 10, 1, 1, "k");
	if (state === 3 || state === 12) {
		box(4, 21, 17, 9, "k");
		box(5, 22, 15, 7, "b");
		box(11, 25, 3, 2, "w");
	}
	if (state === 4) {
		box(11, 19 + (f % 2), 8, 8, "k");
		box(12, 20 + (f % 2), 6, 6, "b");
	}
	if (state === 8 || state === 9) {
		box(10, 4, 11, 4, "k");
		box(11, 4, 9, 3, "g");
		for (const x of [10, 14, 18]) box(x, 2, 3, 3, state === 8 ? "g" : "p");
	}
	if (state === 10)
		for (let x = 1; x < 31; x += 3) box(x, 27 + ((x + f) % 3), 2, 3, "v");
	if ([6, 7, 11, 12, 5].includes(state)) {
		const glyph = [
			"111010010000010",
			"111001011000010",
			"010010010000010",
			"101010101000000",
			"111001010100111",
		][[6, 7, 11, 12, 5].indexOf(state)];
		[...glyph].forEach((n, i) => {
			if (n === "1")
				box(
					24 + (i % 3) * 2,
					1 + Math.floor(i / 3) * 2 + (f % 2),
					2,
					2,
					state === 11 ? "p" : "w",
				);
		});
	}
}
writeFileSync("apps/web/public/dev/cat.png", PNG.sync.write(png));
