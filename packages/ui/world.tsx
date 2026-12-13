"use client";
import { useEffect, useRef, useState } from "react";
import { frame, states, type State, type reactions } from "../pet-engine";
const ink = "#30372b",
	wood = "#b87d50",
	tan = "#edbb77",
	leaf = "#77915c",
	green = "#bbcb9d",
	cream = "#fffae0",
	blue = "#9dbfcc",
	red = "#bd6250",
	gold = "#ffda65";
export const layers = [
	"clouds",
	"stars",
	"meteor",
	"rain",
	"server",
	"monitor",
	"fan",
	"droplets",
	"plants",
	"fire",
	"clock",
	"tv",
] as const;
export type Layer = (typeof layers)[number];
const visibleLayers: Layer[] = [];
export function World({
	state,
	react,
	fps = 5,
	loop = true,
	night: forced,
	hidden = visibleLayers,
	grid = false,
	sheet = process.env.NEXT_PUBLIC_CAT || "/dev/cat.png",
	room = process.env.NEXT_PUBLIC_ROOM,
	paused = false,
	manual = 0,
}: {
	state: State;
	react: (e: keyof typeof reactions) => void;
	fps?: number;
	loop?: boolean;
	night?: boolean;
	hidden?: Layer[];
	grid?: boolean;
	sheet?: string;
	room?: string;
	paused?: boolean;
	manual?: number;
}) {
	const ref = useRef<HTMLCanvasElement>(null);
	const [rain, setRain] = useState(false);
	const [tv, setTv] = useState(true);
	const [fire, setFire] = useState(true);
	const [active, setActive] = useState(false);
	const [motion, setMotion] = useState(true);
	const elapsed = useRef(0);
	const start = useRef(0);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const media = matchMedia("(prefers-reduced-motion: reduce)");
		let visible = false;
		function update() {
			setActive(visible && !document.hidden);
			setMotion(!media.matches);
		}
		const observer = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			update();
		});
		observer.observe(el);
		document.addEventListener("visibilitychange", update);
		media.addEventListener("change", update);
		return () => {
			observer.disconnect();
			document.removeEventListener("visibilitychange", update);
			media.removeEventListener("change", update);
		};
	}, []);
	useEffect(() => {
		start.current = elapsed.current;
	}, [state, sheet, loop]);
	useEffect(() => {
		const canvas = ref.current,
			ctx = canvas?.getContext("2d");
		if (!ctx || !active) return;
		const c = ctx;
		c.imageSmoothingEnabled = false;
		const cat = new Image(),
			bg = new Image();
		const on = (name: Layer) => !hidden.includes(name);
		function box(x: number, y: number, w: number, h: number, color: string) {
			c.fillStyle = color;
			c.fillRect(Math.floor(x), Math.floor(y), w, h);
		}
		function rect(x: number, y: number, w: number, h: number, color: string) {
			box(x, y, w, h, ink);
			box(x + 1, y + 1, w - 2, h - 2, color);
		}
		function draw() {
			const t = elapsed.current,
				f = Math.floor(t * 4),
				now = new Date(),
				hour = now.getHours(),
				night = forced ?? (hour < 6 || hour >= 18);
			box(0, 0, 320, 96, night ? "#31405a" : "#93c8d1");
			if (on("stars") && night)
				for (let i = 0; i < 38; i++) {
					const x = (i * 71) % 320,
						y = (i * 31) % 44;
					box(x, y, 1, 1, cream);
					if ((i + f) % 17 === 0) {
						box(x - 1, y, 3, 1, cream);
						box(x, y - 1, 1, 3, cream);
					}
				}
			if (on("meteor") && night && t % 9 < 1)
				for (let i = 0; i < 7; i++)
					box(236 - (t % 9) * 42 + i * 2, 3 + (t % 9) * 21 - i, 3, 1, cream);
			for (let i = -9; i <= 9; i++) {
				const w = Math.floor(Math.sqrt(92 - i * i));
				box(215 - w, 17 + i, w * 2, 1, night ? cream : gold);
			}
			if (on("clouds"))
				for (let i = 0; i < 6; i++) {
					const x = ((i * 67 + t * 2) % 400) - 50,
						y = 10 + (i % 3) * 7,
						col = night ? "#525f78" : cream;
					box(x, y, 39, 3, col);
					box(x + 6, y - 3, 24, 4, col);
					box(x + 12, y - 6, 11, 4, col);
				}
			for (let j = 0; j < 3; j++)
				for (let x = 0; x < 320; x += 2) {
					const y =
						34 +
						j * 9 +
						2 * Math.floor(4 * Math.sin(x / 19 + j * 4) + 2 * Math.sin(x / 7));
					box(
						x,
						y,
						2,
						75 - y,
						(night
							? ["#586786", "#475774", "#32465b"]
							: ["#79a6a0", "#709580", "#547557"])[j],
					);
				}
			for (let i = 0; i < 26; i++) {
				const x = i * 13,
					y = 38 + ((i * 17) % 22);
				for (let j = 0; j < 10; j++)
					box(x - j, y + j * 2, j * 2 + 1, 5, night ? "#25394a" : "#425f48");
			}
			if (rain && on("rain"))
				for (let i = 0; i < 100; i++)
					box((i * 79) % 320, (i * 27 + t * 53) % 60, 1, 4, blue);
			if (!bg.naturalWidth) {
				for (const x of [0, 66, 134, 202, 270, 316]) {
					rect(x, 0, 5, 66, wood);
					box(x + 1, 0, 1, 65, tan);
				}
				rect(0, 58, 320, 9, wood);
				box(0, 59, 320, 2, tan);
				for (let i = 0; i < 5; i++) {
					box(0, 67 + 6 * i, 320, 6, "#926043");
					box(0, 67 + 6 * i, 320, 1, "#633f36");
					for (let x = (i % 2) * 21; x < 320; x += 42) {
						box(x, 67 + i * 6, 1, 6, "#633f36");
						box(x + 4, 69 + i * 6, 9, 1, wood);
					}
				}
				rect(0, 0, 320, 4, wood);
				for (const x of [0, 292]) {
					rect(x, 0, 28, 68, "#88593f");
					for (let i = 0; i < 4; i++) {
						rect(x, 6 + i * 15, 28, 3, tan);
						for (let j = 0; j < 6; j++)
							rect(
								x + 2 + j * 4,
								9 + i * 15 + (j % 3),
								4,
								12 - (j % 3),
								[green, red, blue, tan][(i + j) % 4],
							);
					}
				}
				rect(83, 63, 150, 21, wood);
				rect(81, 59, 154, 7, tan);
				for (const x of [84, 207])
					for (let j = 0; j < 2; j++) {
						rect(x, 66 + j * 8, 25, 8, "#d9975a");
						box(x + 9, 69 + j * 8, 6, 2, ink);
					}
				rect(111, 54, 14, 6, cream);
				rect(94, 30, 48, 26, cream);
				rect(97, 33, 42, 20, "#254643");
				rect(101, 57, 32, 4, cream);
				rect(183, 33, 21, 27, "#556057");
				for (let i = 0; i < 3; i++) rect(185, 35 + i * 6, 17, 5, ink);
				rect(238, 43, 41, 30, wood);
				rect(241, 46, 29, 23, ink);
				rect(22, 47, 42, 35, "#a45542");
				rect(20, 45, 46, 5, tan);
				rect(28, 54, 30, 27, ink);
			}
			if (bg.naturalWidth) c.drawImage(bg, 0, 0);
			if (on("fire") && fire)
				for (let i = 0; i < 11; i++) {
					const h = 5 + ((i * 71 + f * 3) % 11);
					box(32 + i * 2, 77 - h, 2, h, red);
					box(32 + i * 2, 82 - h, 2, h - 5, gold);
					box(32 + i * 2, 73 - ((f + i * 7) % 22), 1, 1, gold);
				}
			if (on("monitor"))
				for (let j = 0; j < 5; j++)
					box(
						101 + (j % 2) * 4,
						36 + 3 * j,
						5 + ((j * 13 + f) % 23),
						1,
						j % 2 ? blue : green,
					);
			if (on("server"))
				for (let i = 0; i < 3; i++)
					box(187, 37 + i * 6, 3, 1, (f + i) % 3 ? green : red);
			if (on("fan"))
				for (let j = 0; j < 4; j++)
					box(
						192 + Math.cos(t * 4 + (j * Math.PI) / 2) * 3,
						54 + Math.sin(t * 4 + (j * Math.PI) / 2) * 3,
						2,
						2,
						cream,
					);
			if (on("tv") && tv) {
				box(243, 48, 25, 19, blue);
				for (let i = 0; i < 7; i++) box(243, 48 + i * 3, 25, 1, "#7cacbc");
				box(246 + (f % 17), 54, 4, 4, cream);
			}
			if (on("clock")) {
				rect(212, 50, 20, 10, ink);
				c.fillStyle = gold;
				const digits = [
					31599, 11415, 29671, 29647, 23497, 31183, 31215, 29257, 31727, 31695,
					1040,
				];
				[...now.toTimeString().slice(0, 5)].forEach((d, i) => {
					const bits = digits[d === ":" ? 10 : Number(d)];
					for (let j = 0; j < 15; j++)
						if (bits & (1 << (14 - j)))
							box(213 + i * 4 + (j % 3), 52 + Math.floor(j / 3), 1, 1, gold);
				});
			}
			if (on("plants"))
				for (const x of [10, 73, 285, 306]) {
					const y = x === 73 ? 69 : 79;
					rect(x - 7, y - 9, 14, 12, red);
					rect(x - 8, y - 10, 16, 4, tan);
					for (let j = -2; j <= 2; j++) {
						const dx = Math.round(Math.sin(t * 2 + x));
						box(x + j * 3, y - 18, 2, 8, ink);
						rect(x + j * 4 - 3 + dx, y - 28 + Math.abs(j) * 4, 8, 11, leaf);
						box(x + j * 4 - 2 + dx, y - 27 + Math.abs(j) * 4, 3, 4, green);
					}
				}
			rect(171, 51, 8, 9, blue);
			if (on("droplets")) box(174, 42 + (f % 9), 2, 3, blue);
			if (state === "Error" || state === "Offline")
				for (let i = 0; i < 6; i++)
					box(
						120 + Math.sin(i + f) * 4,
						27 - ((i * 4 + f) % 23),
						4,
						4,
						"#999786",
					);
			if (state === "Celebrating")
				for (let i = 0; i < 20; i++)
					box(
						134 + ((i * 13) % 48),
						(i * 7 + f * 3) % 53,
						2,
						2,
						[gold, cream, red][i % 3],
					);
			const s =
				state === "Idle" && loop && motion && !paused && t % 6 > 5
					? "Blink"
					: state;
			const x = 144 + (s === "Walk" ? Math.round(Math.sin(t * 3) * 5) : 0);
			const index =
				states.indexOf(s) * 4 +
				(paused ? manual : frame(t - start.current, fps, loop));
			if (cat.naturalWidth)
				c.drawImage(cat, index * 32, 0, 32, 32, x, 30, 32, 32);
			if (grid) {
				c.strokeStyle = red;
				c.strokeRect(x + 0.5, 30.5, 31, 31);
				box(0, 60, 320, 1, red);
				box(160, 0, 1, 96, red);
			}
		}
		cat.onload = bg.onload = draw;
		cat.src = sheet;
		if (room) bg.src = room;
		draw();
		const timer = setInterval(
			() => {
				if (motion && !paused) elapsed.current += 1 / 30;
				draw();
			},
			motion && !paused ? 1000 / 30 : 60000,
		);
		return () => {
			clearInterval(timer);
			cat.onload = bg.onload = null;
		};
	}, [
		state,
		active,
		motion,
		grid,
		hidden,
		rain,
		fire,
		tv,
		sheet,
		room,
		fps,
		loop,
		forced,
		paused,
		manual,
	]);
	return (
		<div className="world">
			<canvas
				width="320"
				height="96"
				ref={ref}
				aria-label={`Development room. Cat: ${state}`}
			/>
			{(
				[
					[
						"Fireplace",
						13,
						65,
						() => {
							setFire(!fire);
							react("fire");
						},
					],
					["Window rain", 50, 16, () => setRain(!rain)],
					["Pet the cat", 50, 51, () => react("pet")],
					["Water", 55, 64, () => react("water")],
					[
						"Television",
						81,
						60,
						() => {
							setTv(!tv);
							react("tv");
						},
					],
					["Plant", 92, 67, () => react("plant")],
				] as const
			).map(([label, x, y, action]) => (
				<button
					key={label}
					type="button"
					title={label}
					aria-label={label}
					style={{ left: `${x}%`, top: `${y}%` }}
					onClick={action}
				/>
			))}
		</div>
	);
}
